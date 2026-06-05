import cors from 'cors';
import { Request, Response, NextFunction } from 'express';
import { config } from '../config';

const corsMiddleware = cors({
  origin: '*',
  methods: ['GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

/**
 * Returns an Express middleware that applies CORS headers to every request
 * *except* those whose path matches a STATIC_ROUTES entry.
 *
 * Static/cacheable routes are served via CDN -- CORS preflight headers on
 * these endpoints add unnecessary round-trips and interfere with CDN edge
 * caching, so they are exempted here.
 */
export function configureCors() {
  return (req: Request, res: Response, next: NextFunction): void => {
    const isStaticRoute = config.STATIC_ROUTES.some(
      (route) => req.path === route || req.path.startsWith(route + '/')
    );

    if (isStaticRoute) {
      next();
      return;
    }

    corsMiddleware(req, res, next);
  };
}
