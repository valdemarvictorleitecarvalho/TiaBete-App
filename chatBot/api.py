from pydantic import BaseModel
from fastapi import FastAPI
from llm import ask_llm, stream_llm
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import json

app = FastAPI(title="TiaBete API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    question: str

class ChatResponse(BaseModel):
    answer: str

@app.get("/health")
def health():
    return {"status": "ok"}

MAX_CHARS = 1000
@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    question = req.question.strip()

    if len(question) > MAX_CHARS:
        return {"answer": "Por favor, envie uma pergunta mais curta."}

    answer = ask_llm(question)
    return {"answer": answer}

@app.post("/chat/stream")
def chat_stream(payload: dict):
    question = payload["question"]

    def event_generator():
        for chunk in stream_llm(question):
            yield f"data: {json.dumps({'token': chunk})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream"
    )