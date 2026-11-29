import logging

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    Query,
)
from starlette.concurrency import run_in_threadpool

from app.api.dependencies import verify_internal_api_key
from app.services.document_service import (
    create_document,
    MAX_FILE_SIZE_BYTES,
    get_student_document_for_retry,
    list_student_documents,
)
from app.services.ingestion_service import ingest_document
from app.services.document_service import delete_student_document
from app.services.document_service import delete_global_document


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/internal/documents",
    tags=["Internal Documents"],
)


@router.post("/global")
async def upload_global_document(
    course_id: int = Form(...),
    title: str = Form(...),
    file: UploadFile = File(...),
    _: bool = Depends(verify_internal_api_key),
):
    """
    Upload and ingest a global course document.

    This endpoint must only be called by the trusted Express backend.
    Express is responsible for administrator authorization.
    """

    filename = file.filename or ""

    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported.",
        )

    pdf_bytes = await file.read(MAX_FILE_SIZE_BYTES + 1)

    if len(pdf_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="PDF cannot exceed 20 MB.",
        )

    if not pdf_bytes.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file.",
        )

    try:
        # Register document and upload original PDF.
        document = await run_in_threadpool(
            create_document,
            course_id=course_id,
            title=title,
            file_name=filename,
            pdf_bytes=pdf_bytes,
            visibility="global",
            uploaded_by=None,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception:
        logger.exception("Global document upload failed.")

        raise HTTPException(
            status_code=500,
            detail="Could not register or upload the document.",
        )

    # Process the uploaded document.
    try:
        ingestion_result = await run_in_threadpool(
            ingest_document,
            document["id"],
        )

    except Exception:
        logger.exception(
            "Global document ingestion failed: %s",
            document["id"],
        )

        raise HTTPException(
            status_code=500,
            detail={
                "message": "Document uploaded, but ingestion failed.",
                "document_id": document["id"],
                "status": "failed",
            },
        )

    return {
        "success": True,
        "message": "Global document uploaded and processed.",
        "document": {
            "id": document["id"],
            "course_id": document["course_id"],
            "title": document["title"],
            "file_name": document["file_name"],
            "visibility": document["visibility"],
            "status": "completed",
        },
        "ingestion": ingestion_result,
    }


@router.post("/student")
async def upload_student_document(
    course_id: int = Form(...),
    title: str = Form(...),
    student_id: str = Form(...),
    file: UploadFile = File(...),
    _: bool = Depends(verify_internal_api_key),
):
    """
    Upload and ingest a private student document.

    student_id must be supplied by the trusted Express backend,
    never directly by the browser.
    """

    filename = file.filename or ""

    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported.",
        )

    pdf_bytes = await file.read(MAX_FILE_SIZE_BYTES + 1)

    if len(pdf_bytes) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="PDF cannot exceed 20 MB.",
        )

    if not pdf_bytes.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file.",
        )

    try:
        document = await run_in_threadpool(
            create_document,
            course_id=course_id,
            title=title,
            file_name=filename,
            pdf_bytes=pdf_bytes,
            visibility="private",
            uploaded_by=student_id,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except Exception:
        logger.exception("Student document upload failed.")

        raise HTTPException(
            status_code=500,
            detail="Could not register or upload the document.",
        )

    try:
        ingestion_result = await run_in_threadpool(
            ingest_document,
            document["id"],
        )

    except Exception:
        logger.exception(
            "Student document ingestion failed: %s",
            document["id"],
        )

        raise HTTPException(
            status_code=500,
            detail={
                "message": "Document uploaded, but ingestion failed.",
                "document_id": document["id"],
                "status": "failed",
            },
        )

    return {
        "success": True,
        "message": "Student document uploaded and processed.",
        "document": {
            "id": document["id"],
            "course_id": document["course_id"],
            "title": document["title"],
            "file_name": document["file_name"],
            "visibility": document["visibility"],
            "status": "completed",
        },
        "ingestion": ingestion_result,
    }


@router.get("/student")
async def get_student_documents(
    student_id: str,
    course_id: int | None = None,
    limit: int = Query(default=20, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    _: bool = Depends(verify_internal_api_key),
):
    try:
        documents = await run_in_threadpool(
            list_student_documents,
            student_id,
            course_id,
            limit,
            offset,
        )

        return {
            "success": True,
            "count": len(documents),
            "documents": documents,
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except Exception:
        logger.exception("Failed to list student documents")
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve student documents.",
        )
    

@router.delete("/student/{document_id}")
async def delete_student_document_endpoint(
    document_id: str,
    student_id: str,
    _: bool = Depends(verify_internal_api_key),
):
    try:
        deleted = await run_in_threadpool(
            delete_student_document,
            document_id,
            student_id,
        )

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail="Document not found.",
            )

        return {
            "success": True,
            "message": "Document deleted successfully.",
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except HTTPException:
        raise

    except Exception:
        logger.exception("Failed to delete student document")

        raise HTTPException(
            status_code=500,
            detail="Could not delete document.",
        )

@router.post("/student/{document_id}/retry")
async def retry_student_document_endpoint(
    document_id: str,
    student_id: str,
    _: bool = Depends(verify_internal_api_key),
):
    try:
        document = await run_in_threadpool(
            get_student_document_for_retry,
            document_id,
            student_id,
        )

        if not document:
            raise HTTPException(
                status_code=404,
                detail="Document not found.",
            )

        result = await run_in_threadpool(
            ingest_document,
            document_id,
        )

        return {
            "success": True,
            "message": "Document ingestion completed successfully.",
            "result": result,
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error),
        )

    except HTTPException:
        raise

    except Exception:
        logger.exception("Failed to retry student document ingestion")

        raise HTTPException(
            status_code=500,
            detail="Document ingestion retry failed. Check the document status.",
        )


@router.delete("/global/{document_id}")
async def delete_global_document_endpoint(
    document_id: str,
    _: bool = Depends(verify_internal_api_key),
):
    try:
        deleted = await run_in_threadpool(
            delete_global_document,
            document_id,
        )

        if not deleted:
            raise HTTPException(
                status_code=404,
                detail="Global document not found.",
            )

        return {
            "success": True,
            "message": "Global document deleted successfully.",
        }

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))

    except HTTPException:
        raise

    except Exception:
        logger.exception("Failed to delete global document.")

        raise HTTPException(
            status_code=500,
            detail="Could not delete global document.",
        )
