from fastapi import FastAPI, UploadFile, File, HTTPException
import os

from fastapi import APIRouter, FastAPI, UploadFile, File, HTTPException
from app.services.pdf_processor import extract_pdf_text
from app.utils.chunker import create_chunks
from app.services.embedding_batcher import iter_embedding_batches
from app.services.embedding_service import EMBEDDING_DIMENSIONS
from app.services.supabase_client import get_supabase_client
from app.api.documents import router as documents_router
from app.api.tutor import router as tutor_router



app = FastAPI(
    title="MasterPath RAG Service",
    description="Course-aware AI learning assistant",
    version="1.0.0"
)

dev_router = APIRouter()
app.include_router(documents_router)
app.include_router(tutor_router)


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "MasterPath RAG"
    }


@dev_router.post("/dev/process-pdf")
async def process_pdf(file: UploadFile = File(...)):

    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported."
        )

    pdf_bytes = await file.read()

    if len(pdf_bytes) > 20 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="PDF must be smaller than 20 MB."
        )

    try:
        extracted = extract_pdf_text(pdf_bytes)

        chunks = create_chunks(
            extracted["pages"],
            chunk_size=450,
            chunk_overlap=80
        )

        return {
            "filename": file.filename,
            "page_count": extracted["page_count"],
            "pages_with_text": len(extracted["pages"]),
            "total_chunks": len(chunks),
            "chunks_preview": chunks[:5]
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="PDF processing failed."
        )


@dev_router.post("/dev/embed-test")
async def embed_test(file: UploadFile = File(...)):

    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are supported."
        )

    pdf_bytes = await file.read()

    if len(pdf_bytes) > 20 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="PDF must be smaller than 20 MB."
        )

    try:
        extracted = extract_pdf_text(pdf_bytes)

        chunks = create_chunks(
            extracted["pages"],
            chunk_size=450,
            chunk_overlap=80
        )

        # Test only the first 3 chunks.
        test_chunks = chunks[:3]

        embedded_count = 0
        embedding_preview = None

        for batch in iter_embedding_batches(
            chunks=test_chunks,
            document_title=file.filename or "Untitled document"
        ):
            embedded_count += len(batch)

            if embedding_preview is None:
                embedding_preview = batch[0]["embedding"][:5]

        return {
            "filename": file.filename,
            "chunks_tested": len(test_chunks),
            "embeddings_generated": embedded_count,
            "embedding_dimensions": EMBEDDING_DIMENSIONS,
            "embedding_preview": embedding_preview
        }
    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Embedding generation failed. Check server logs."
        )


@dev_router.get("/dev/supabase-test")
def supabase_test():
    try:
        supabase = get_supabase_client()

        response = (
            supabase
            .table("rag_documents")
            .select("id")
            .limit(1)
            .execute()
        )

        return {
            "success": True,
            "message": "Supabase connection successful.",
            "rows_returned": len(response.data)
        }

    except Exception as error:
        return {
            "success": False,
            "error": str(error)
        }


if os.getenv("ENABLE_DEV_ENDPOINTS", "false").lower() == "true":
    app.include_router(dev_router)