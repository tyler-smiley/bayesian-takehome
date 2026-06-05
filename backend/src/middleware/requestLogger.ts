import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

export function requestLogger() {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (config.LOG_LEVEL === 'error') {
      next();
      return;
    }

    const start = Date.now();
    const { method, path: reqPath } = req;

    res.on('finish', () => {
      const ms = Date.now() - start;
      const status = res.statusCode;
      if (config.LOG_LEVEL === 'info') {
        console.log(`${method} ${reqPath} ${status} ${ms}ms`);
      } else if (config.LOG_LEVEL === 'warn' && status >= 400) {
        console.warn(`${method} ${reqPath} ${status} ${ms}ms`);
      }
    });

    next();
  };
}
