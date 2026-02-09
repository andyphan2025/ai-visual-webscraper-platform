import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { BrowserSession } from './BrowserSession';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const sessions = new Map<string, BrowserSession>();

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    const session = new BrowserSession(socket);
    sessions.set(socket.id, session);

    session.init().catch(e => console.error('Failed to init session:', e));

    socket.on('navigate', async (url: string) => {
        console.log(`Navigating to ${url} for ${socket.id}`);
        await session.navigate(url);
    });

    socket.on('interaction', async (event: any) => {
        await session.handleInput(event);
    });

    socket.on('get_recording', () => {
        const events = session.getEvents();
        socket.emit('recording_data', events);
    });

    socket.on('go_back', async () => {
        await session.goBack();
    });

    socket.on('go_forward', async () => {
        await session.goForward();
    });

    socket.on('replay', async () => {
        await session.replay();
    });

    socket.on('disconnect', async () => {
        console.log('User disconnected:', socket.id);
        await session.close();
        sessions.delete(socket.id);
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
