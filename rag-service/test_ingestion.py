
from pathlib import Path

from app.services.document_service import create_document
from app.services.ingestion_service import ingest_document


PDF_PATH = Path("MasterPath_DKVMN-KAPS_Research_Paper.pdf") 


def main():
    if not PDF_PATH.exists():
        raise FileNotFoundError(
            f"PDF not found: {PDF_PATH.resolve()}"
        )

    pdf_bytes = PDF_PATH.read_bytes()

    # Register and upload a test global document.
    document = create_document(
        course_id=1,
        title="DKVMN-KAPS Research Paper (Test)",
        file_name=PDF_PATH.name,
        pdf_bytes=pdf_bytes,
        visibility="global",
        uploaded_by=None,
    )

    print("\nDocument registered and uploaded.")
    print("Document ID:", document["id"])
    print("Storage path:", document["storage_path"])

    # Run ingestion.
    result = ingest_document(document["id"])

    print("\nIngestion completed:")
    for key, value in result.items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    main()
