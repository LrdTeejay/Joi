export default function errorHandler(err, req, res, next) {
  console.error('Unhandled error:', err);

  // Prisma unique constraint (P2002)
  if (err?.code === 'P2002') {
    const fields = err?.meta?.target ?? [];
    return res.status(409).json({
      success: false,
      message: `Unique constraint failed on: ${fields.join(', ')}`
    });
  }

  // Example of handling Prisma connection issues
  if (err?.message?.includes('connect') || err?.code === 'P1001') {
    return res.status(503).json({ success: false, message: 'Database unavailable' });
  }

  // Default: internal server error, avoid leaking stack in production
  const status = err.status || 500;
  const message = err.clientMessage || err.message || 'Internal Server Error';
  return res.status(status).json({ success: false, message });
}