from pydantic import BaseModel
from fastapi import FastAPI
from assistant import answer, stream_answer
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from contextlib import asynccontextmanager
from rag import guidelines
import json

@asynccontextmanager
async def lifespan(_: FastAPI):
    # Load the search model now: the first question does not wait for it, and a
    # broken index stops the startup.
    guidelines()
    yield

app = FastAPI(title="TiaBete API", lifespan=lifespan)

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

@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    return {"answer": answer(req.question)}

@app.post("/chat/stream")
def chat_stream(req: ChatRequest):
    def event_generator():
        for token in stream_answer(req.question):
            yield f"data: {json.dumps({'token': token})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream"
    )
