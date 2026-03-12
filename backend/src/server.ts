import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server as WebSocketServer } from 'ws';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import sessionsRoutes from './routes/sessions';

const app = express();
app.use(express.json());
app.use(cors());

// Mount REST Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/sessions', sessionsRoutes);

const server = http.createServer(app);

// The Switchboard: WebSocket Relay
const wss = new WebSocketServer({ server });
const sessions = new Map<string, { user: any, worker: any, buffer: any[] }>();

wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '', `http://${req.headers.host}`);
    const type = url.searchParams.get('type'); // 'user' or 'worker'
    const sessionId = url.searchParams.get('id');

    if (!sessionId) {
        ws.close(1008, 'Session ID required');
        return;
    }

    if (!sessions.has(sessionId)) {
        sessions.set(sessionId, { user: null, worker: null, buffer: [] });
    }
    const session = sessions.get(sessionId)!;

    if (type === 'worker') {
        session.worker = ws;
        console.log(`[Switchboard] Worker connected for session ${sessionId}`);

        // Flush any buffered user messages to the worker
        session.buffer.forEach(msg => ws.send(msg));
        session.buffer = [];

        // Relay messages from Worker -> User (Screencast, Status updates)
        ws.on('message', (msg) => {
            if (session.user && session.user.readyState === ws.OPEN) {
                session.user.send(msg.toString());
            }
        });

        ws.on('close', () => {
            console.log(`[Switchboard] Worker disconnected for ${sessionId}`);
            session.worker = null;
        });
    }
    else if (type === 'user') {
        session.user = ws;
        console.log(`[Switchboard] User connected for session ${sessionId}`);

        // Relay messages from User -> Worker (Interactions, commands)
        ws.on('message', (msg) => {
            if (session.worker && session.worker.readyState === ws.OPEN) {
                session.worker.send(msg.toString());
            } else {
                // Buffer user input if worker isn't hot yet
                session.buffer.push(msg.toString());
            }
        });

        ws.on('close', () => {
            console.log(`[Switchboard] User disconnected for ${sessionId}`);
            session.user = null;
        });
    }
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`[Coordinator] Server running on http://localhost:${PORT}`);
});
