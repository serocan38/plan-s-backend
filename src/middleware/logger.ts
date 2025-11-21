import type { NextFunction, Request, Response } from 'express';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const startTime = Date.now();
  const { method, originalUrl } = req;

  console.log(`${method} ${originalUrl}`);

  const originalJson = res.json.bind(res);
  const originalSend = res.send.bind(res);

  res.json = (body: unknown) => {
    const duration = Date.now() - startTime;
    console.log(`${method} ${originalUrl} - ${res.statusCode} (${duration}ms)`);
    return originalJson(body);
  };

  res.send = (body: unknown) => {
    const duration = Date.now() - startTime;
    console.log(`${method} ${originalUrl} - ${res.statusCode} (${duration}ms)`);
    return originalSend(body);
  };

  next();
};
