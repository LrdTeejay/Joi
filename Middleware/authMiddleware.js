import jwt from 'jsonwebtoken';
import jwtConfig from '../config/jwtConfig.js';
import prisma from '../db/prisma.js';

export default async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Missing or malformed Authorization header' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, message: 'Missing token' });
    }

    let payload;
    try {
      payload = jwt.verify(token, jwtConfig.secret);
    } catch (err) {
      // Token expired or invalid
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    if (!payload || !payload.userId) {
      return res.status(401).json({ success: false, message: 'Invalid token payload' });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, username: true, email: true, createdAt: true, updatedAt: true }
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    req.user = user;
    req.jwtPayload = payload;

    return next();
  } catch (error) {
    console.error('verifyToken middleware error:', error);
    return res.status(500).json({ success: false, message: 'Server error in auth middleware' });
  }
}