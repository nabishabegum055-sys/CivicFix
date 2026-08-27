import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectDB, closeDB } from './server/config/db';
import healthRoutes from './server/routes/healthRoutes';
import { notFoundHandler, errorHandler } from './server/middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = 3000;

// Ensure uploads folder exists for local storage fallback
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

import authRoutes from './server/routes/authRoutes.js';
import issueRoutes from './server/routes/issueRoutes.js';
import aiRoutes from './server/routes/aiRoutes.js';
import notificationRoutes from './server/routes/notificationRoutes.js';
import adminRoutes from './server/routes/adminRoutes.js';
import officerRoutes from './server/routes/officerRoutes.js';
import { dataStore } from './server/services/dataStore.js';

// Base Middlewares
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Static uploads folder for local image storage fallback
app.use('/uploads', express.static(uploadsDir));

// API Routes
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/officer', officerRoutes);

// Seed reset endpoint for demo
app.post('/api/seed/reset', (req, res) => {
  dataStore.seedMemory();
  res.json({ message: 'Demo data reloaded successfully.' });
});

async function startServer() {
  // Connect to MongoDB in background without blocking server startup
  connectDB().catch((err) => {
    console.warn('[CivicFix AI Database] Non-fatal DB connection error:', err.message);
  });

  // Vite middleware for frontend development / production static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
      },
      appType: 'spa',
    });
    
    app.use(vite.middlewares);

    // HTML fallback for single-page application in dev mode
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api') || url.startsWith('/uploads')) {
        return next();
      }
      try {
        const indexPath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // API 404 & Centralized Error Handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CivicFix AI] Server running on http://0.0.0.0:${PORT}`);
  });

  // Graceful shutdown handling
  const shutdown = async (signal: string) => {
    console.log(`\n[CivicFix AI] Received ${signal}. Gracefully closing server and database connections...`);
    server.close(async () => {
      await closeDB();
      console.log('[CivicFix AI] Process terminated cleanly.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[CivicFix AI] Failed to start server:', err);
});
