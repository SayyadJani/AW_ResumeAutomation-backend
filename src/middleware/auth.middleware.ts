import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const protect = (req: Request, res: Response, next: NextFunction) => {
    try {
        let token;
        if (req.headers.authorization) {
            if (req.headers.authorization.startsWith('Bearer ')) {
                token = req.headers.authorization.split(' ')[1];
            } else {
                return res.status(401).json({ message: 'Not authorized: Authorization header must start with Bearer' });
            }
        } else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        if (!token) {
            return res.status(401).json({ message: 'Not authorized: No token provided' });
        }

        const secret = process.env.JWT_SECRET || 'default_jwt_secret_for_dev';
        const decoded = jwt.verify(token, secret);

        req.user = decoded;
        next();
    } catch (error: any) {
        console.error('Auth Middleware Error:', error.message);
        return res.status(401).json({ message: 'Not authorized: Invalid or expired token' });
    }
};

export { protect };
