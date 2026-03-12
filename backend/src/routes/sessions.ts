import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// POST /sessions (Create a scraping session)
router.post('/', authenticateToken, async (req: any, res: Response): Promise<any> => {
    const { target_url, prompt } = req.body;

    if (!target_url) {
        return res.status(400).json({ error: 'target_url is required' });
    }

    try {
        const session = await prisma.session.create({
            data: {
                target_url,
                prompt: prompt || '',
                userId: req.user.userId,
                status: 'pending'
            }
        });

        // In a real Cloud Run environment, you would trigger a Cloud Run Job or Task here.
        // For local development/testing, we assume the worker will connect to the switchboard.
        console.log(`[Coordinator] Session ${session.id} created. Waiting for worker...`);

        return res.status(201).json(session);
    } catch (error) {
        console.error('Create session error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /sessions (List user sessions)
router.get('/', authenticateToken, async (req: any, res: Response): Promise<any> => {
    try {
        const sessions = await prisma.session.findMany({
            where: { userId: req.user.userId },
            orderBy: { created_at: 'desc' }
        });
        return res.status(200).json(sessions);
    } catch (error) {
        console.error('List sessions error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// GET /sessions/:id (Get session status)
router.get('/:id', authenticateToken, async (req: any, res: Response): Promise<any> => {
    try {
        const session = await prisma.session.findUnique({
            where: { id: req.params.id }
        });

        if (!session || session.userId !== req.user.userId) {
            return res.status(404).json({ error: 'Session not found' });
        }

        return res.status(200).json(session);
    } catch (error) {
        console.error('Get session error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// DELETE /sessions/:id (Delete session)
router.delete('/:id', authenticateToken, async (req: any, res: Response): Promise<any> => {
    try {
        const session = await prisma.session.findUnique({
            where: { id: req.params.id }
        });

        if (!session || session.userId !== req.user.userId) {
            return res.status(404).json({ error: 'Session not found' });
        }

        await prisma.session.delete({ where: { id: req.params.id } });
        return res.status(204).send();
    } catch (error) {
        console.error('Delete session error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
