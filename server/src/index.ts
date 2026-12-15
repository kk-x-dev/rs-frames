import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import connectDB, { getDb } from './config/db.js';
import collectionsRouter from './routes/collections.routes.js';
import collectioFrameItemsRouter from './routes/collection.frameItems.routes.js';
import itemsRouter from './routes/frameitems.routes.js'
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      success: false,
      message: 'Invalid JSON payload provided. Please check your syntax.',
    });
    return;
  }

  // Pass any other errors to your default error handler
  next(err);
});

// Routes
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

app.use("/api/collections", collectionsRouter);
app.use("/api/collections/:collectionId/frame-items", collectioFrameItemsRouter);
app.use("/api/items", itemsRouter);


async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  } 
}

startServer();
