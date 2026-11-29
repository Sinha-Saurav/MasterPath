from app.services.retrieval_service import retrieve_relevant_chunks
from app.services.generation_service import generate_tutor_response

STUDENT_ID = "99d37bab-6b27-4e75-ac0f-fff1a5f63bb8"
COURSE_ID = 1  # DBMS

def main():
    question = "Explain the main idea behind the DKVMN-KAPS model."

    chunks = retrieve_relevant_chunks(
        question=question,
        student_id=STUDENT_ID,
        course_id=COURSE_ID,
        top_k=5,
    )

    result = generate_tutor_response(
        question=question,
        retrieved_chunks=chunks,
        learner_context={
            "course_mastery": 0.95,
            "topic_mastery": 0.90,
            "learning_level": "advanced",
        },
    )

    print("\nAI TUTOR RESPONSE:\n")
    print(result["answer"])

    print("\nSOURCES:\n")
    for source in result["sources"]:
        print(source)

    print("\nHas context:", result["has_context"])


if __name__ == "__main__":
    main()