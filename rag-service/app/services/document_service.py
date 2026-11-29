
from uuid import uuid4, UUID
from pathlib import PurePosixPath
import logging

from app.services.storage_service import upload_pdf
from app.services.storage_service import delete_pdf

from app.services.supabase_client import get_supabase_client


MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024  # 20 MB


def register_document(
    course_id: int,
    title: str,
    file_name: str,
    file_size_bytes: int,
    visibility: str,
    uploaded_by: str | None = None,
):
    """
    Register a PDF document in rag_documents.

    Global documents:
        uploaded_by = None

    Private student documents:
        uploaded_by = authenticated student's UUID
    """

    # Validate course ID
    if isinstance(course_id, bool) or not isinstance(course_id, int) or course_id <= 0:
        raise ValueError("Invalid course ID.")

    # Validate title
    title = title.strip() if isinstance(title, str) else ""
    if not title:
        raise ValueError("Document title is required.")

    # Validate filename
    if not isinstance(file_name, str) or not file_name.strip():
        raise ValueError("Filename is required.")

    # Store only the filename, not a client-supplied path
    file_name = PurePosixPath(file_name.replace("\\", "/")).name

    if not file_name.lower().endswith(".pdf"):
        raise ValueError("Only PDF documents are supported.")

    # Validate file size
    if (
        isinstance(file_size_bytes, bool)
        or not isinstance(file_size_bytes, int)
        or file_size_bytes <= 0
        or file_size_bytes > MAX_FILE_SIZE_BYTES
    ):
        raise ValueError("PDF must be between 1 byte and 20 MB.")

    # Validate visibility and ownership
    if visibility not in ("global", "private"):
        raise ValueError("Visibility must be 'global' or 'private'.")

    if visibility == "global":
        if uploaded_by is not None:
            raise ValueError(
                "Global documents cannot have a student owner."
            )
    else:
        if not uploaded_by:
            raise ValueError(
                "Private documents require a student owner."
            )

        try:
            uploaded_by = str(UUID(uploaded_by))
        except (ValueError, TypeError, AttributeError):
            raise ValueError("Invalid student ID.")

    # Generate a unique document ID and storage path
    document_id = str(uuid4())

    if visibility == "global":
        storage_path = f"global/{course_id}/{document_id}.pdf"
    else:
        storage_path = (
            f"students/{uploaded_by}/{course_id}/{document_id}.pdf"
        )

    document_data = {
        "id": document_id,
        "course_id": course_id,
        "uploaded_by": uploaded_by,
        "title": title,
        "file_name": file_name,
        "storage_path": storage_path,
        "mime_type": "application/pdf",
        "file_size_bytes": file_size_bytes,
        "visibility": visibility,
        "status": "pending",
    }

    supabase = get_supabase_client()

    response = (
        supabase
        .table("rag_documents")
        .insert(document_data)
        .execute()
    )

    if not response.data:
        raise RuntimeError("Failed to register document.")

    return response.data[0]


def delete_student_document(document_id, student_id):
    try:
        document_id = str(UUID(document_id))
        student_id = str(UUID(student_id))
    except (ValueError, TypeError):
        raise ValueError("Invalid document ID or student ID.")

    client = get_supabase_client()

    response = (
        client
        .table("rag_documents")
        .select("id, storage_path, status")
        .eq("id", document_id)
        .eq("uploaded_by", student_id)
        .eq("visibility", "private")
        .limit(1)
        .execute()
    )

    if not response.data:
        return False

    document = response.data[0]

    if document["status"] == "processing":
        raise ValueError("Cannot delete a document while it is processing.")

    # Delete the PDF first. If this fails, retain the database record.
    delete_pdf(document["storage_path"])

    # Deleting the document also cascades to its chunks.
    client.table("rag_documents").delete().eq(
        "id", document_id
    ).eq(
        "uploaded_by", student_id
    ).eq(
        "visibility", "private"
    ).execute()

    return True


def update_document_status(
    document_id: str,
    status: str,
    error_message: str | None = None,
    page_count: int | None = None,
):
    """
    Update a document's processing status.
    """

    allowed_statuses = {
        "pending",
        "processing",
        "completed",
        "failed",
    }

    if status not in allowed_statuses:
        raise ValueError("Invalid document status.")

    try:
        document_id = str(UUID(document_id))
    except (ValueError, TypeError, AttributeError):
        raise ValueError("Invalid document ID.")

    update_data = {
        "status": status,
        "error_message": error_message,
    }

    if page_count is not None:
        if page_count < 0:
            raise ValueError("Page count cannot be negative.")
        update_data["page_count"] = page_count

    supabase = get_supabase_client()

    response = (
        supabase
        .table("rag_documents")
        .update(update_data)
        .eq("id", document_id)
        .execute()
    )

    if not response.data:
        raise RuntimeError("Document not found or status update failed.")

    return response.data[0]


def delete_document_record(document_id: str):
    """
    Delete a document record.
    Used for cleanup when initial registration/upload fails.
    """

    try:
        document_id = str(UUID(document_id))
    except (ValueError, TypeError, AttributeError):
        raise ValueError("Invalid document ID.")

    supabase = get_supabase_client()

    response = (
        supabase
        .table("rag_documents")
        .delete()
        .eq("id", document_id)
        .execute()
    )

    return response.data


logger = logging.getLogger(__name__)


def create_document(
    course_id: int,
    title: str,
    file_name: str,
    pdf_bytes: bytes,
    visibility: str,
    uploaded_by: str | None = None,
):
    """
    Register a document and upload its PDF to Supabase Storage.

    Supports both global and private student documents.
    """

    # Validate actual file bytes, not client-reported size.
    if not pdf_bytes:
        raise ValueError("PDF file is empty.")

    actual_size = len(pdf_bytes)

    if actual_size > MAX_FILE_SIZE_BYTES:
        raise ValueError("PDF cannot exceed 20 MB.")

    if not pdf_bytes.startswith(b"%PDF-"):
        raise ValueError("Invalid PDF file.")

    # Create the database record.
    document = register_document(
        course_id=course_id,
        title=title,
        file_name=file_name,
        file_size_bytes=actual_size,
        visibility=visibility,
        uploaded_by=uploaded_by,
    )

    document_id = document["id"]
    storage_path = document["storage_path"]

    # Upload the PDF.
    try:
        upload_pdf(
            storage_path=storage_path,
            pdf_bytes=pdf_bytes,
        )

    except Exception as error:
        logger.exception(
            "PDF upload failed for document %s",
            document_id,
        )

        # Keep the record for debugging and retry visibility.
        try:
            update_document_status(
                document_id=document_id,
                status="failed",
                error_message=str(error)[:1000],
            )
        except Exception:
            logger.exception(
                "Could not update failed status for document %s",
                document_id,
            )

        raise

    return document




def list_student_documents(student_id, course_id=None, limit=20, offset=0):
    try:
        student_id = str(UUID(student_id))
    except (ValueError, TypeError, AttributeError):
        raise ValueError("Invalid student ID.")

    if limit < 1 or limit > 100:
        raise ValueError("Limit must be between 1 and 100.")

    if offset < 0:
        raise ValueError("Offset cannot be negative.")

    if course_id is not None:
        if not isinstance(course_id, int) or course_id <= 0:
            raise ValueError("Invalid course ID.")

    query = (
        get_supabase_client()
        .table("rag_documents")
        .select(
            "id, course_id, title, file_name, file_size_bytes, "
            "visibility, status, page_count, error_message, created_at"
        )
        # Include global documents and this student's private documents only.
        .or_(
            f"visibility.eq.global,and(visibility.eq.private,uploaded_by.eq.{student_id})"
        )
    )

    if course_id is not None:
        query = query.eq("course_id", course_id)

    response = (
        query
        .order("created_at", desc=True)
        .range(offset, offset + limit - 1)
        .execute()
    )

    return response.data or []



def get_student_document_for_retry(document_id, student_id):
    try:
        document_id = str(UUID(document_id))
        student_id = str(UUID(student_id))
    except (ValueError, TypeError):
        raise ValueError("Invalid document ID or student ID.")

    response = (
        get_supabase_client()
        .table("rag_documents")
        .select("id, status")
        .eq("id", document_id)
        .eq("uploaded_by", student_id)
        .eq("visibility", "private")
        .limit(1)
        .execute()
    )

    if not response.data:
        return None

    document = response.data[0]

    if document["status"] != "failed":
        raise ValueError(
            f"Only failed documents can be retried. Current status: {document['status']}."
        )

    return document



def delete_global_document(document_id: str):
    """
    Delete a global document, its original PDF, and its
    associated chunks.

    Administrator authorization must be enforced by Express.
    """

    try:
        document_id = str(UUID(document_id))
    except (ValueError, TypeError, AttributeError):
        raise ValueError("Invalid document ID.")

    client = get_supabase_client()

    response = (
        client
        .table("rag_documents")
        .select("id, storage_path, status, visibility")
        .eq("id", document_id)
        .eq("visibility", "global")
        .is_("uploaded_by", "null")
        .limit(1)
        .execute()
    )

    if not response.data:
        return False

    document = response.data[0]

    if document["status"] == "processing":
        raise ValueError(
            "Cannot delete a document while it is processing."
        )

    # Delete original PDF first.
    delete_pdf(document["storage_path"])

    # Database deletion cascades to associated chunks.
    delete_response = (
        client
        .table("rag_documents")
        .delete()
        .eq("id", document_id)
        .eq("visibility", "global")
        .is_("uploaded_by", "null")
        .execute()
    )

    if not delete_response.data:
        raise RuntimeError(
            "PDF was deleted, but the document record could not be deleted."
        )

    return True
