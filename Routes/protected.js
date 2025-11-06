import express from 'express';
import verifyToken from '../Middleware/authMiddleware.js';
import prisma from '../db/prisma.js';

const router = express.Router();

// Protect all routes in this router
router.use(verifyToken);

/**
 * GET /api/profile
 * Return current user's profile from DB (protected)
 */
router.get('/profile', async (req, res) => {
  try {
    // verifyToken already loaded fresh user into req.user
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    // Fetch latest user data (you can also rely on req.user)
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, email: true, createdAt: true, updatedAt: true }
    });

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('GET /profile error:', error);
    return res.status(500).json({ success: false, message: 'Error fetching profile', error: error.message });
  }
});

router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const [user, projectCount, recentProjects] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, username: true, email: true, createdAt: true }
      }),
      prisma.project.count({ where: { ownerId: userId } }),
      prisma.project.findMany({
        where: { ownerId: userId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, title: true, description: true, createdAt: true }
      })
    ]);

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const dashboard = {
      user,
      projectCount,
      recentProjects
    };

    return res.status(200).json({ success: true, dashboard });
  } catch (error) {
    console.error('GET /dashboard error:', error);
    return res.status(500).json({ success: false, message: 'Error fetching dashboard data', error: error.message });
  }
});

router.put('/profile', async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

    const { username, email } = req.body;
    if (!username && !email) {
      return res.status(400).json({ success: false, message: 'Nothing to update. Provide username or email.' });
    }

    // Build update data
    const data = {};
    if (username) data.username = String(username).trim();
    if (email) data.email = String(email).trim().toLowerCase();

    // Update user, handling unique constraint errors (Prisma P2002)
    try {
      const updated = await prisma.user.update({
        where: { id: userId },
        data,
        select: { id: true, username: true, email: true, createdAt: true, updatedAt: true }
      });

      return res.status(200).json({ success: true, message: 'Profile updated', user: updated });
    } catch (prismaError) {
      // Unique constraint violation
      if (prismaError?.code === 'P2002') {
        // Determine which field caused it (Prisma meta contains target)
        const target = prismaError?.meta?.target || [];
        return res.status(409).json({
          success: false,
          message: `Update failed — ${target.join(', ')} already in use`
        });
      }
      throw prismaError;
    }
  } catch (error) {
    console.error('PUT /profile error:', error);
    return res.status(500).json({ success: false, message: 'Error updating profile', error: error.message });
  }
});

export default router;