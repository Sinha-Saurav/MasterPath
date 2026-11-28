
from app.services.embedding_service import generate_embeddings
from app.services.supabase_client import get_supabase_client


DEFAULT_TOP_K = 5
MAX_TOP_K = 20


def retrieve_relevant_chunks(
    question: str,
    student_id: str,
    course_id: int,
    top_k: int = DEFAULT_TOP_K,
):
    """
    Retrieve relevant document chunks for a student
    within a selected course.

    Results include global documents and the student's
    own private documents.
    """

    if not isinstance(question, str) or not question.strip():
        raise ValueError("Question cannot be empty.")

    if not student_id:
        raise ValueError("Student ID is required.")

    if not isinstance(course_id, int) or course_id <= 0:
        raise ValueError("A valid course ID is required.")

    if not isinstance(top_k, int) or not 1 <= top_k <= MAX_TOP_K:
        raise ValueError(f"top_k must be between 1 and {MAX_TOP_K}.")

    # 1. Generate the query embedding.
    query_embedding = generate_embeddings(
        texts=[question.strip()],
        task_type="RETRIEVAL_QUERY",
    )[0]

    # 2. Search Supabase using the existing RPC.
    response = (
        get_supabase_client()
        .rpc(
            "match_rag_chunks",
            {
                "query_embedding": query_embedding,
                "p_course_id": course_id,
                "p_student_id": student_id,
                "p_match_count": top_k,
            },
        )
        .execute()
    )

    return response.data or []
