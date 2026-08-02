import uuid
import logging
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any

from app.config import settings
from app.schemas import (
    StartSessionRequest, StartSessionResponse,
    ChatRequest, ChatResponse,
    EvaluateRequest, EvaluationResponse,
    EndSessionRequest, EndSessionResponse
)
from app.services.gemini import GeminiService, LEVELS
from app.services.azure_speech import AzureSpeechService

# Setup logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("speakwise.main")

app = FastAPI(
    title="SpeakWise AI API",
    description="Backend services for SpeakWise AI - AI Communication Coach",
    version="1.0.0"
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the exact domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory database for sessions
# Format: { session_id: { "level": str, "topic": str, "history": list, "report": dict } }
sessions_db: Dict[str, Dict[str, Any]] = {}

@app.get("/")
def read_root():
    return {
        "app": "SpeakWise AI API",
        "status": "online",
        "simulation_mode": not settings.is_gemini_configured,
        "azure_speech_configured": settings.is_azure_speech_configured
    }

@app.get("/api/azure-token")
def get_azure_token():
    """
    Returns an ephemeral Azure Speech authentication token for client-side SDK.
    """
    token, region = AzureSpeechService.get_token()
    return {
        "token": token,
        "region": region
    }

@app.post("/api/start-session", response_model=StartSessionResponse)
def start_session(request: StartSessionRequest):
    session_id = str(uuid.uuid4())
    level = request.level.lower()
    
    # Retrieve available topics for this level
    level_data = LEVELS.get(level)
    if not level_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid communication level: {request.level}"
        )
    
    topics = level_data["topics"]
    
    # If no topic specified, pick the first one
    topic = request.topic if request.topic else topics[0]
    if topic not in topics:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Topic '{topic}' is not valid for level '{request.level}'"
        )
        
    welcome_msg = GeminiService.get_welcome_message(level, topic)
    
    # Initialize session history with the welcome message
    sessions_db[session_id] = {
        "level": level,
        "topic": topic,
        "history": [
            {"sender": "ai", "text": welcome_msg}
        ],
        "report": None
    }
    
    logger.info(f"Started session {session_id} for level {level}, topic: {topic}")
    
    return StartSessionResponse(
        sessionId=session_id,
        welcomeMessage=welcome_msg,
        topics=topics
    )

@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    session_id = request.sessionId
    if session_id not in sessions_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Session {session_id} not found."
        )
        
    session = sessions_db[session_id]
    
    # Append user message to history
    session["history"].append({"sender": "user", "text": request.message})
    
    # Generate response
    reply = GeminiService.generate_chat_reply(
        level=session["level"],
        topic=session["topic"],
        history=session["history"]
    )
    
    # Append AI reply to history
    session["history"].append({"sender": "ai", "text": reply})
    
    logger.info(f"Chat exchange in session {session_id}: User={request.message[:30]}... AI={reply[:30]}...")
    
    return ChatResponse(
        sessionId=session_id,
        reply=reply,
        audioUrl=None  # Clients use local synthesis or client-side Azure Speech SDK
    )

@app.post("/api/evaluate", response_model=EvaluationResponse)
def evaluate(request: EvaluateRequest):
    session_id = request.sessionId
    if session_id not in sessions_db:
        # Create a temporary fallback session if not exists
        sessions_db[session_id] = {
            "level": "intermediate",
            "topic": "Technology",
            "history": [],
            "report": None
        }
        
    session = sessions_db[session_id]
    
    # Use transcript provided in body, or fall back to stored history
    transcript = [msg.dict() for msg in request.transcript] if request.transcript else session["history"]
    
    if not transcript:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot evaluate an empty conversation transcript."
        )

    # Run evaluation
    evaluation_result = GeminiService.evaluate_conversation(
        level=session["level"],
        topic=session["topic"],
        history=transcript
    )
    
    # Save report
    session["report"] = evaluation_result
    logger.info(f"Evaluated session {session_id}. Overall score: {evaluation_result.get('overallScore')}")
    
    return evaluation_result

@app.post("/api/end-session", response_model=EndSessionResponse)
def end_session(request: EndSessionRequest):
    session_id = request.sessionId
    if session_id not in sessions_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Session {session_id} not found."
        )
    
    # Keep session for evaluation retrieval but log ending
    logger.info(f"Ended session {session_id}")
    return EndSessionResponse(
        status="success",
        sessionId=session_id
    )

@app.get("/api/report/{sessionId}", response_model=EvaluationResponse)
def get_report(sessionId: str):
    if sessionId not in sessions_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Session {sessionId} not found."
        )
        
    session = sessions_db[sessionId]
    report = session.get("report")
    
    if not report:
        # If not evaluated yet, perform evaluation on current history
        if not session["history"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No conversation history to generate a report."
            )
        report = GeminiService.evaluate_conversation(
            level=session["level"],
            topic=session["topic"],
            history=session["history"]
        )
        session["report"] = report

    return report
