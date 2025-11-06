import dotenv from 'dotenv';
dotenv.config();

const jwtConfig = {
  secret: process.env.JWT_SECRET || 'your-fallback-secret-key',
  expiresIn: '1h'
};

export default jwtConfig;