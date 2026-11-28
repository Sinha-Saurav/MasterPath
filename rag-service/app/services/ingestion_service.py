
import logging

from app.services.supabase_client import get_supabase_client
from app.services.storage_service import download_pdf
from app.services.pdf_processor import extract_pdf_text
from app.utils.chunker import create_chunks
from app.services.embedding_batcher import iter_embedding_batches
from app.services.embedding_service import EMBEDDING_DIMENSIONS
from app.services.document_service import update_document_status


logger = logging.getLogger(__name__)


def ingest_document(document_id: str):
    """
    Process a registered PDF document:
    download -> extract -> chunk -> embed -> persist.
    
    Existing chunks are skipped, allowing interrupted ingestion
    to resume without regenerating already-saved embeddings.
    """

    supabase = get_supabase_client()

    # 1. Retrieve document information
    response = (
        supabase
        .table("rag_documents")
        .select("id, title, storage_path, status")
        .eq("id", document_id)
        .limit(1)
        .execute()
    )

    if not response.data:
        raise ValueError("Document not found.")

    document = response.data[0]

    if document["status"] == "processing":
        raise ValueError(
            "This document is already being processed."
        )

    if document["status"] == "completed":
        raise ValueError(
            "This document has already been processed."
        )

    if document["status"] not in ("pending", "failed"):
        raise ValueError("Document cannot be processed in its current state.")

    try:
        # 2. Mark document as processing
        update_document_status(
            document_id=document_id,
            status="processing"
        )

        # 3. Download original PDF
        pdf_bytes = download_pdf(document["storage_path"])

        # 4. Extract text page by page
        extracted = extract_pdf_text(pdf_bytes)

        page_count = extracted["page_count"]
        pages = extracted["pages"]

        # 5. Create chunks
        chunks = create_chunks(
            pages=pages,
            chunk_size=450,
            chunk_overlap=80
        )

        if not chunks:
            raise ValueError("No chunks could be created from this PDF.")

        # 6. Retrieve already-persisted chunk indices
        existing_response = (
            supabase
            .table("rag_chunks")
            .select("chunk_index")
            .eq("document_id", document_id)
            .execute()
        )

        existing_indices = {
            row["chunk_index"]
            for row in existing_response.data
        }

        # Only process missing chunks
        missing_chunks = [
            chunk for chunk in chunks
            if chunk["chunk_index"] not in existing_indices
        ]

        newly_saved = 0

        # 7. Generate embeddings and save each batch
        for batch in iter_embedding_batches(
            chunks=missing_chunks,
            document_title=document["title"]
        ):
            rows = []

            for chunk in batch:
                embedding = chunk["embedding"]

                if len(embedding) != EMBEDDING_DIMENSIONS:
                    raise RuntimeError(
                        "Unexpected embedding dimensions."
                    )

                rows.append({
                    "document_id": document_id,
                    "chunk_index": chunk["chunk_index"],
                    "content": chunk["content"],
                    "embedding": embedding,
                    "page_number": chunk["start_page"],
                    "metadata": {
                        "start_page": chunk["start_page"],
                        "end_page": chunk["end_page"],
                        "page_numbers": chunk["page_numbers"],
                        "word_count": chunk["word_count"]
                    }
                })

            # Upsert makes saving a batch idempotent.
            (
                supabase
                .table("rag_chunks")
                .upsert(
                    rows,
                    on_conflict="document_id,chunk_index"
                )
                .execute()
            )

            newly_saved += len(rows)

            logger.info(
                "Saved %s chunks for document %s",
                len(rows),
                document_id
            )

        # 8. Verify every expected chunk exists
        verification = (
            supabase
            .table("rag_chunks")
            .select("chunk_index")
            .eq("document_id", document_id)
            .execute()
        )

        saved_indices = {
            row["chunk_index"]
            for row in verification.data
        }

        expected_indices = {
            chunk["chunk_index"] for chunk in chunks
        }

        if not expected_indices.issubset(saved_indices):
            raise RuntimeError(
                "Some chunks are missing from the database."
            )

        # 9. Mark document as completed
        update_document_status(
            document_id=document_id,
            status="completed",
            page_count=page_count
        )

        return {
            "success": True,
            "document_id": document_id,
            "page_count": page_count,
            "total_chunks": len(chunks),
            "newly_saved_chunks": newly_saved,
            "previously_saved_chunks": len(existing_indices)
        }

    except Exception as error:
        logger.exception(
            "Ingestion failed for document %s",
            document_id
        )

        try:
            update_document_status(
                document_id=document_id,
                status="failed",
                error_message=str(error)[:1000]
            )
        except Exception:
            logger.exception(
                "Could not update failed status for %s",
                document_id
            )

        raise
