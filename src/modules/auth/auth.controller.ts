import { Request, Response } from 'express';
import asyncHandler from '../../utils/asyncHandler';
import { prisma } from '../../config/db';
import { hashPassword, matchPassword } from '../../utils/passwordHash';
import generateToken from '../../utils/generateToken';
import { successResponse, errorResponse } from '../../utils/responseFormatter';

export const registerUser = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, fullName, targetRole } = req.body;

    if (!email || !password || !fullName) {
        return errorResponse(res, 400, 'Please add all required fields');
    }

    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
        return errorResponse(res, 400, 'User already exists');
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
        data: {
            email,
            passwordHash: hashedPassword,
            fullName,
            targetRole: targetRole || '',
        },
    });

    if (user) {
        const token = generateToken(res, user.id);

        successResponse(res, 201, 'User registered successfully', {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
            },
            token
        });
    } else {
        errorResponse(res, 400, 'Invalid user data');
    }
});

export const loginUser = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });

    if (user && (await matchPassword(password, user.passwordHash))) {
        const token = generateToken(res, user.id);

        successResponse(res, 200, 'Login successful', {
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
            },
            token
        });
    } else {
        errorResponse(res, 401, 'Invalid email or password');
    }
});

export const logoutUser = asyncHandler(async (req: Request, res: Response) => {
    res.cookie('token', '', {
        httpOnly: true,
        expires: new Date(0),
    });

    successResponse(res, 200, 'Logged out successfully');
});
