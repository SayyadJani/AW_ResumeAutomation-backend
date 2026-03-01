import { Response } from 'express';

const successResponse = (res: Response, statusCode: number, message: string, data: any = {}) => {
    return res.status(statusCode).json({
        success: true,
        message,
        ...data
    });
};

const errorResponse = (res: Response, statusCode: number, message: string) => {
    return res.status(statusCode).json({
        success: false,
        message
    });
};

export { successResponse, errorResponse };
