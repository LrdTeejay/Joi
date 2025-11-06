import express from 'express';
import { loginSchema, registerSchema, projectSchema } from './Validation/schema.js';
import validateRequest from './Middleware/validate.js';
import verifyToken from './Middleware/authMiddleware.js';
import protectedRoutes from './Routes/protected.js';
import errorHandler from './middleware/errorHandler.js';

app.use('/api', protectedRoutes);
app.use(errorHandler);
const app = express ();
const Port = process.env.Port || 3000;
app.get('/protected', verifyToken, (req, res) => {
  // req.user is available and guaranteed to be fresh from DB
  res.json({ success: true, message: 'You reached a protected route', user: req.user });
});

app.use(express.json());

app.post('/api/users/register', validateRequest(registerSchema), (req, res) => {
    const { username, email, password } = req.body;
        
    try {
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user: { username, email, password }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error registering user',
            error: error.message
        });
    }
})

app.post('/api/users/login', validateRequest(loginSchema), (req, res) => {
    const { email, password } = req.body;

    try {
        // Simulating successful login
        res.status(200).json({
            success: true,
            message: 'User logged in successfully',
            user: { email }
        });
    } catch (error) {
        res.status(401).json({
            success: false,
            message: 'Invalid credentials',
            error: error.message
        });
    }
})

app.post('/api/users/project', validateRequest(projectSchema), (req, res) =>{
    const { title, description } = req.body;

    try {
        // Simulating successful project creation
        res.status(201).json({
            success: true,
            message: 'Project created successfully',
            project: { title, description }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating project',
            error: error.message
        });
    }
})



app.listen(Port, ()=> {
    console.log(`Server is running on http://localhost:${Port}`)
})