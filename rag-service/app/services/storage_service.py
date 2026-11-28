
from app.services.supabase_client import get_supabase_client

BUCKET_NAME = "rag-documents"


def upload_pdf(storage_path: str, pdf_bytes: bytes):
    """
    Upload a PDF to the private rag-documents bucket.
    """

    if not pdf_bytes:
        raise ValueError("PDF file is empty.")

    if not pdf_bytes.startswith(b"%PDF-"):
        raise ValueError("Invalid PDF file.")

    supabase = get_supabase_client()

    response = (
        supabase
        .storage
        .from_(BUCKET_NAME)
        .upload(
            path=storage_path,
            file=pdf_bytes,
            file_options={
                "content-type": "application/pdf",
                "upsert": "false"
            }
        )
    )

    return response



def download_pdf(storage_path: str) -> bytes:
    """
    Download an existing PDF from the private Supabase bucket.
    """

    if not storage_path:
        raise ValueError("Storage path is required.")

    supabase = get_supabase_client()

    response = (
        supabase
        .storage
        .from_(BUCKET_NAME)
        .download(storage_path)
    )

    if not response:
        raise RuntimeError("Could not download PDF from storage.")

    return response


def delete_pdf(storage_path: str):
    if not storage_path:
        raise ValueError("Storage path is required.")

    response = (
        get_supabase_client()
        .storage
        .from_(BUCKET_NAME)
        .remove([storage_path])
    )

    return response
