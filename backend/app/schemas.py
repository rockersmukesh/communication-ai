from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Literal

class StartSessionRequest(BaseModel):
    level: Literal["basic", "intermediate", "professional"]
    topic: Optional[str] = None

class StartSessionResponse(BaseModel):
    sessionId: str
    welcomeMessage: str
    topics: List[str]

class ChatRequest(BaseModel):
    sessionId: str
    message: str

class ChatResponse(BaseModel):
    sessionId: str
    reply: str
    audioUrl: Optional[str] = None

class MistakeItem(BaseModel):
    incorrect: str
    correct: str

class EvaluationResponse(BaseModel):
    overallScore: int = Field(..., ge=0, le=100)
    grammar: int = Field(..., ge=0, le=100)
    vocabulary: int = Field(..., ge=0, le=100)
    fluency: int = Field(..., ge=0, le=100)
    confidence: int = Field(..., ge=0, le=100)
    articulation: int = Field(..., ge=0, le=100)
    strengths: List[str]
    mistakes: List[MistakeItem]
    suggestions: List[str]
    feedback: str

class EndSessionRequest(BaseModel):
    sessionId: str

class EndSessionResponse(BaseModel):
    status: str
    sessionId: str

class MessageModel(BaseModel):
    sender: Literal["user", "ai"]
    text: str

class EvaluateRequest(BaseModel):
    sessionId: str
    transcript: List[MessageModel]
