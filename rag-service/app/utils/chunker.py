def create_chunks(
    pages,
    chunk_size=450,
    chunk_overlap=80
):
    """
    Create chunks across page boundaries while preserving
    original page numbers.

    Each chunk contains:
        - chunk_index
        - content
        - start_page
        - end_page
        - page_numbers
        - word_count
    """

    if chunk_size <= 0:
        raise ValueError("Chunk size must be positive.")

    if chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError(
            "Chunk overlap must be non-negative and smaller than chunk size."
        )

    # Flatten all page words while retaining their source page.
    word_stream = []

    for page in pages:
        page_number = page["page_number"]
        words = page["text"].split()

        for word in words:
            word_stream.append({
                "word": word,
                "page_number": page_number
            })

    chunks = []
    step = chunk_size - chunk_overlap

    start = 0
    chunk_index = 0

    while start < len(word_stream):

        end = min(start + chunk_size, len(word_stream))

        chunk_words = word_stream[start:end]

        content = " ".join(
            item["word"] for item in chunk_words
        )

        page_numbers = sorted(set(
            item["page_number"] for item in chunk_words
        ))

        chunks.append({
            "chunk_index": chunk_index,
            "content": content,
            "start_page": page_numbers[0],
            "end_page": page_numbers[-1],
            "page_numbers": page_numbers,
            "word_count": len(chunk_words)
        })

        chunk_index += 1

        if end >= len(word_stream):
            break

        start += step

    return chunks
