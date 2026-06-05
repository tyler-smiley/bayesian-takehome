import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

/**
 * Intercepts res.json() and truncates any array payload to MAX_RESPONSE_ITEMS
 * before the body is serialized and sent.
 */
export function responseLimit() {
  return (_req: Request, res: Response, next: NextFunction): void => {
    const originalJson = res.json.bind(res);

    res.json = (body: unknown): Response => {
      if (Array.isArray(body) && body.length > config.MAX_RESPONSE_ITEMS) {
        return originalJson(body.slice(0, config.MAX_RESPONSE_ITEMS));
      }
      return originalJson(body);
    };

    next();
  };
}
