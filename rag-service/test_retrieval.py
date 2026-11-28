
from app.services.retrieval_service import retrieve_relevant_chunks


def main():
    results = retrieve_relevant_chunks(
        question="What is the main contribution of DKVMN-KAPS?",
        student_id="99d37bab-6b27-4e75-ac0f-fff1a5f63bb8",
        course_id=1,
        top_k=5,
    )

    print(f"\nRetrieved {len(results)} chunks:\n")

    for index, chunk in enumerate(results, start=1):
        print(f"--- Result {index} ---")
        print("Document:", chunk.get("document_title"))
        print("Page:", chunk.get("page_number"))
        print("Similarity:", chunk.get("similarity"))
        print("Content:", chunk.get("content"))
        print()


if __name__ == "__main__":
    main()
