import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import validate from '../Middleware/validate.js'; 
import { registerSchema, loginSchema } from '../validation/schemas.js';

const router = express.Router();
const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

router.post('/register', validate(registerSchema), async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const existingUser = await prisma.user.findFirst({
            where: { OR: [{ email: email }, { username: username }] }
        });

        if (existingUser) {
            return res.status(409).json({
                status: 'error',
                message: 'A user with this email or username already exists.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        const newUser = await prisma.user.create({
            data: {
                username: username,
                email: email,
                password: hashedPassword
            }
        });

        res.status(201).json({ 
            status: 'success',
            message: 'User registered successfully',
            data: { id: newUser.id, username: newUser.username, email: newUser.email }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            status: 'error',
            message: 'An internal server error occurred.'
        });
    }
});

router.post('/login', validate(loginSchema), async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({
            where: { email: email }
        });

        if (!user) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid credentials.'
            });
        }

        const isPasswordMatch = await bcrypt.compare(password, user.password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                status: 'error',
                message: 'Invalid credentials.'
            });
        }

        
        const payload = {
            id: user.id,
            username: user.username,
            email: user.email
        };


        const token = jwt.sign(
            payload, 
            process.env.JWT_SECRET,
            { expiresIn: '1h' }     
        );

        res.status(200).json({
            status: 'success',
            message: 'Login successful',
            data: {
                token: token
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            status: 'error',
            message: 'An internal server error occurred.'
        });
    }
});

export default router;