import pymupdf as fitz


def extract_pdf_text(pdf_bytes: bytes):
    """
    Extract text page by page from a PDF.

    Returns:
        page_count: Total number of pages.
        pages: List of dictionaries containing page number and text.
    """

    try:
        document = fitz.open(
            stream=pdf_bytes,
            filetype="pdf"
        )

        pages = []

        for page_number, page in enumerate(document, start=1):
            text = page.get_text("text").strip()

            if text:
                pages.append({
                    "page_number": page_number,
                    "text": text
                })

        page_count = len(document)
        document.close()

        if not pages:
            raise ValueError(
                "No extractable text found in this PDF."
            )

        return {
            "page_count": page_count,
            "pages": pages
        }

    except Exception as error:
        if isinstance(error, ValueError):
            raise

        raise ValueError(
            f"Could not process PDF: {str(error)}"
        )
