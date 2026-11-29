
import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.api.dependencies import verify_internal_api_key
from app.services.retrieval_service import retrieve_relevant_chunks
from app.services.generation_service import generate_tutor_response


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/internal/tutor",
    tags=["Internal AI Tutor"],
)


class TutorRequest(BaseModel):
    student_id: UUID
    course_id: int = Field(gt=0)
    question: str = Field(min_length=1, max_length=5000)
    learner_context: dict | None = None
    conversation_history: list[dict] = Field(default_factory=list)


@router.post(
    "/ask",
    dependencies=[Depends(verify_internal_api_key)],
)
def ask_tutor(request: TutorRequest):

    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty.",
        )

    try:
        # Retrieve relevant course material.
        retrieved_chunks = retrieve_relevant_chunks(
            question=question,
            student_id=str(request.student_id),
            course_id=request.course_id,
            top_k=5,
        )

        # Generate a mastery-aware answer.
        result = generate_tutor_response(
            question=question,
            retrieved_chunks=retrieved_chunks,
            learner_context=request.learner_context,
            conversation_history=request.conversation_history[-6:],
        )

        return {
            "success": True,
            "answer": result["answer"],
            "sources": result["sources"],
            "has_context": result["has_context"],
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )

    except Exception:
        logger.exception("AI Tutor request failed.")

        raise HTTPException(
            status_code=500,
            detail="The AI Tutor could not process your request.",
        )
