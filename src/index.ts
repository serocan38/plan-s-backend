import { createServer } from 'node:http';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { Server } from 'socket.io';
import { GlobalConfig } from './config/globalConfig';
import { initTLEUpdateJob } from './jobs/tleUpdateJob';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/logger';
import routes from './routes';
import { setSatelliteIO } from './routes/satellites/create';
import { initDatabase } from './utils/initDatabase';

const app: Express = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: GlobalConfig.corsOrigin || '*',
    credentials: true,
  },
});

const PORT = GlobalConfig.port;

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
);

// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 100, // Limit each IP to 100 requests per windowMs
//   message: 'Too many requests from this IP, please try again later.',
//   standardHeaders: true,
//   legacyHeaders: false,
// });

// app.use(limiter);

app.use(
  cors({
    origin: GlobalConfig.corsOrigin || '*',
    credentials: true, // Enable cookies
  }),
);

app.use(cookieParser());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use(requestLogger);

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'plan-s-backend',
  });
});

app.use('/api', routes);

app.use(errorHandler);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

httpServer.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

  try {
    await initDatabase();
  } catch (error) {
    console.error('Database init error:', error);
  }

  try {
    await initTLEUpdateJob();
  } catch (error) {
    console.error('TLE job init error:', error);
  }

  setSatelliteIO(io);
});

io.on('connection', (socket) => {
  socket.on('subscribe:satellites', () => {
    console.log('Client subscribed to satellites:', socket.id);
    socket.join('satellites');
  });

  socket.on('unsubscribe:satellites', () => {
    socket.leave('satellites');
  });

  socket.on('request:satellites', () => {
    socket.emit('satellites:data', { satellites: [] });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

export { io };
