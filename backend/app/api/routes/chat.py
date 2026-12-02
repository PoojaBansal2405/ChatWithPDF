from fastapi import APIRouter, Depends, HTTPException
from app.api.dependencies import get_chat_service
from app.services.chat_service import ChatService
from app.schemas.chat import ChatRequest, ChatResponse, MessageResponse
from app.core.exceptions import NotebookNotFoundError

router = APIRouter(
    prefix = "/notebooks/{notebook_id}/chat",
    tags=["Chat"]
)


## ask a question in a notebook
@router.post("/", response_model=ChatResponse)
async def ask_question(
notebook_id: str, 
request: ChatRequest, 
chat_service : ChatService = Depends(get_chat_service)
):
    try:
        result = await chat_service.ask_question(
        notebook_id=notebook_id,
        question=request.question
        )

        return result

    except NotebookNotFoundError as e:
        raise HTTPException(
            status_code=404, 
            detail=str(e)
        )

    except ValueError as e:
        raise HTTPException(
            status_code=400, 
            detail=str(e)
        )


@router.get("/", response_model=list[MessageResponse])
async def get_chat_history(
    notebook_id: str,
    chat_service: ChatService = Depends(get_chat_service)
):
    try:
        return await chat_service.get_chat_history(notebook_id=notebook_id)
    except NotebookNotFoundError as e:
        raise HTTPException(
            status_code=404, 
            detail=str(e)
        )
    
    except ValueError as e:
        raise HTTPException(
            status_code=400, 
            detail=str(e)
        )


@router.delete("/")
async def clear_chat_history(
    notebook_id: str,
    chat_service: ChatService = Depends(get_chat_service)
):
    """Clear all chat messages for a notebook without affecting its documents."""
    try:
        result = await chat_service.clear_chat_history(notebook_id=notebook_id)
        return {
            "message": "Chat history cleared successfully.",
            "deleted_count": result["deleted_count"]
        }

    except NotebookNotFoundError as e:
        raise HTTPException(
            status_code=404,
            detail=str(e)
        )
        