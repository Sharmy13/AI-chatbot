import os
from typing import List

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from pydantic import BaseModel


load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173",
                   "https://ai-chatbot-dusky-six-14.vercel.app",],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


class Message(BaseModel):
    role: str
    text: str


class ChatRequest(BaseModel):
    messages: List[Message]


@app.get("/")
def home():
    return {"message": "AI Chatbot backend is running"}


@app.post("/chat")
def chat(request: ChatRequest):
    conversation = ""

    for message in request.messages:
        if message.role == "user":
            conversation += f"User: {message.text}\n"
        else:
            conversation += f"Assistant: {message.text}\n"

    conversation += "Assistant:"

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=conversation
    )

    return {
        "reply": response.text
    }