import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { prisma } from '../../config/db';
import { successResponse, errorResponse } from '../../utils/responseFormatter';

export const getHistory = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user.id;

    const history = await prisma.resume.findMany({
        where: { userId },
        include: {
            reports: {
                select: {
                    overallScore: true,
                    potentialCategory: true,
                    matchRate: true,
                    createdAt: true,
                }
            }
        },
        orderBy: { uploadedAt: 'desc' }
    });

    if (!history || history.length === 0) {
        return errorResponse(res, 404, 'No history found');
    }

    const formattedHistory = history.map(item => ({
        resumeId: item.id,
        fileName: item.fileName,
        uploadedAt: item.uploadedAt,
        isCurrent: item.isCurrent,
        score: item.reports[0]?.overallScore || 0,
        potential: item.reports[0]?.potentialCategory || 'N/A',
    }));

    successResponse(res, 200, 'History fetched', { history: formattedHistory });
});
