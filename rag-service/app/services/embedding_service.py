
from functools import lru_cache

from google import genai
from google.genai import types

from app.config import GEMINI_API_KEY


MODEL_NAME = "gemini-embedding-001"
EMBEDDING_DIMENSIONS = 768


@lru_cache(maxsize=1)
def get_gemini_client():
    return genai.Client(api_key=GEMINI_API_KEY)


def generate_embeddings(
    texts: list[str],
    document_title: str | None = None,
    task_type: str = "RETRIEVAL_DOCUMENT",
):
    """
    Generate 768-dimensional embeddings.

    RETRIEVAL_DOCUMENT: For uploaded document chunks.
    RETRIEVAL_QUERY: For student questions.
    """

    if not texts:
        raise ValueError("No text provided for embedding.")

    if any(not text.strip() for text in texts):
        raise ValueError("Embedding inputs cannot be empty.")

    allowed_task_types = {
        "RETRIEVAL_DOCUMENT",
        "RETRIEVAL_QUERY",
    }

    if task_type not in allowed_task_types:
        raise ValueError("Unsupported embedding task type.")

    client = get_gemini_client()

    config = {
        "task_type": task_type,
        "output_dimensionality": EMBEDDING_DIMENSIONS,
    }

    # Document titles are useful for document embeddings.
    if document_title and task_type == "RETRIEVAL_DOCUMENT":
        config["title"] = document_title

    response = client.models.embed_content(
        model=MODEL_NAME,
        contents=texts,
        config=types.EmbedContentConfig(**config),
    )

    if not response.embeddings:
        raise RuntimeError("Gemini returned no embeddings.")

    embeddings = [
        embedding.values
        for embedding in response.embeddings
    ]

    if len(embeddings) != len(texts):
        raise RuntimeError(
            "Number of returned embeddings does not match input count."
        )

    for embedding in embeddings:
        if len(embedding) != EMBEDDING_DIMENSIONS:
            raise RuntimeError(
                f"Expected {EMBEDDING_DIMENSIONS} dimensions, "
                f"received {len(embedding)}."
            )

    return embeddings
