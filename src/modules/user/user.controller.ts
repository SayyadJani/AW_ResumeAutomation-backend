import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { prisma } from '../../config/db';
import { successResponse, errorResponse } from '../../utils/responseFormatter';

export const getUserProfile = asyncHandler(async (req: Request, res: Response) => {
    const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { id: true, email: true, fullName: true, targetRole: true },
    });

    if (user) {
        successResponse(res, 200, 'Profile fetched', user);
    } else {
        errorResponse(res, 404, 'User not found');
    }
});

export const updateUserProfile = asyncHandler(async (req: Request, res: Response) => {
    const { fullName, targetRole } = req.body;

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    if (user) {
        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data: {
                fullName: fullName || user.fullName,
                targetRole: targetRole || user.targetRole,
            },
            select: { id: true, email: true, fullName: true, targetRole: true },
        });

        successResponse(res, 200, 'Profile updated', updatedUser);
    } else {
        errorResponse(res, 404, 'User not found');
    }
});
