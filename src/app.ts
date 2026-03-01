import express, { Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';

dotenv.config();

import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/user/user.routes';
import resumeRoutes from './modules/resume/resume.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import historyRoutes from './modules/history/history.routes';
import { errorMiddleware, notFound } from './middleware/error.middleware';

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
}));

app.get('/', (req: Request, res: Response) => {
    res.send('ApplyWizz Backend Services are running!');
});

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/history', historyRoutes);

app.use(notFound);
app.use(errorMiddleware);

export default app;
