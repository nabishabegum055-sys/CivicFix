import { Router, Request, Response } from 'express';
import { getDBStatus } from '../config/db';

const router = Router();
const startTime = Date.now();

router.get('/health', (req: Request, res: Response) => {
  const dbStatus = getDBStatus();
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);

  res.status(200).json({
    status: 'ok',
    app: 'CivicFix AI API',
    environment: process.env.NODE_ENV || 'development',
    uptime: `${uptimeSeconds} seconds`,
    timestamp: new Date().toISOString(),
    database: {
      connected: dbStatus.isConnected,
      state: dbStatus.state,
      host: dbStatus.host || 'N/A',
      name: dbStatus.name || 'N/A',
    },
    system: {
      nodeVersion: process.version,
      memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
    },
  });
});

export default router;
