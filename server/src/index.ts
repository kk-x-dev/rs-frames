import dotenv from 'dotenv';
import path from 'path';

// 1. Load .env.local first so process.env values exist before reading them
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import connectDB, { getDb } from './config/db.js';
import collectionsRouter from './routes/collections.routes.js';
import collectioFrameItemsRouter from './routes/collection.frameItems.routes.js';
import itemsRouter from './routes/frameItems.routes.js';

const isLocal = process.env.NODE_ENV === 'local';
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    'https://rs-frames.vercel.app', // No trailing slash!
    'http://localhost:5173'         // Keep for local development
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true // Set to true if you send cookies or Authorization headers
}));

// app.options('*', cors());

app.use(express.json());

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      success: false,
      message: 'Invalid JSON payload provided. Please check your syntax.',
    });
    return;
  }

  next(err);
});

// Routes
app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'OK',
    message: 'Server is running',
    env: process.env.NODE_ENV,
  });
});

app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.use('/api/collections', collectionsRouter);
app.use('/api/collections/:collectionId/frame-items', collectioFrameItemsRouter);
app.use('/api/items', itemsRouter);

async function startServer() {
  try {
    console.log('Loaded NODE_ENV:', process.env.NODE_ENV);
    await connectDB();

    if (isLocal) {
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    }
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (isLocal) {
  startServer();
}

export default app;