from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any, List
import json
import os
from dotenv import load_dotenv

# Load .env from project root
load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

from api.routes import auth, users, sessions
from core.db import engine
from models.domain import SQLModel

app = FastAPI(title="AI Visual Scraper Backend API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Application startup: Create DB tables if they do not exist
@app.on_event("startup")
def on_startup():
    SQLModel.metadata.create_all(engine)

# Include REST routes
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(sessions.router, prefix="/sessions", tags=["sessions"])

# The Switchboard: WebSocket Relay
class ConnectionManager:
    def __init__(self):
        # sessionId -> {"user": WebSocket, "worker": WebSocket, "buffer": list[str]}
        self.active_sessions: Dict[str, Dict[str, Any]] = {}

    async def connect_user(self, websocket: WebSocket, session_id: str):
        await websocket.accept()
        if session_id not in self.active_sessions:
            self.active_sessions[session_id] = {"user": None, "worker": None, "buffer": []}
        
        self.active_sessions[session_id]["user"] = websocket
        print(f"[Switchboard] User connected for session {session_id}")

    async def connect_worker(self, websocket: WebSocket, session_id: str):
        await websocket.accept()
        if session_id not in self.active_sessions:
            self.active_sessions[session_id] = {"user": None, "worker": None, "buffer": []}
        
        session = self.active_sessions[session_id]
        session["worker"] = websocket
        print(f"[Switchboard] Worker connected for session {session_id}")

        # Flush buffered user messages to the worker
        for msg in session["buffer"]:
            await websocket.send_text(msg)
        session["buffer"].clear()

    def disconnect_user(self, session_id: str):
        if session_id in self.active_sessions:
            self.active_sessions[session_id]["user"] = None
            print(f"[Switchboard] User disconnected for {session_id}")

    def disconnect_worker(self, session_id: str):
        if session_id in self.active_sessions:
            self.active_sessions[session_id]["worker"] = None
            print(f"[Switchboard] Worker disconnected for {session_id}")

    async def relay_from_user(self, session_id: str, message: str):
        session = self.active_sessions.get(session_id)
        if session:
            worker = session.get("worker")
            if worker:
                await worker.send_text(message)
            else:
                session["buffer"].append(message)

    async def relay_from_worker(self, session_id: str, message: str):
        session = self.active_sessions.get(session_id)
        if session:
            user = session.get("user")
            if user:
                await user.send_text(message)

manager = ConnectionManager()

@app.websocket("/")
async def websocket_endpoint(websocket: WebSocket, type: str = None, id: str = None):
    if not id:
        await websocket.close(code=1008, reason="Session ID required")
        return

    if type == "worker":
        await manager.connect_worker(websocket, id)
        try:
            while True:
                data = await websocket.receive_text()
                await manager.relay_from_worker(id, data)
        except WebSocketDisconnect:
            manager.disconnect_worker(id)

    elif type == "user":
        await manager.connect_user(websocket, id)
        try:
            while True:
                data = await websocket.receive_text()
                await manager.relay_from_user(id, data)
        except WebSocketDisconnect:
            manager.disconnect_user(id)
    else:
        await websocket.close(code=1008, reason="Invalid connection type")
