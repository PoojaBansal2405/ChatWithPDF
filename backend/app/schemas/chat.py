from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List, Any

class ChatRequest(BaseModel):
    question: str = Field(
        ...,
        min_length = 1,
        max_length = 2000
    )

class SourceResponse(BaseModel):
    document_id: str
    source: str
    page: Any
    score: float
    preview: str


    
class ChatResponse(BaseModel):
    notebook_id: str
    question: str
    answer: str
    sources: List[SourceResponse] = Field(default_factory=list)

class MessageResponse(BaseModel):
    notebook_id: str
    role: str
    content: str
    timestamp: datetime
    sources: List[SourceResponse] = Field(default_factory=list)
