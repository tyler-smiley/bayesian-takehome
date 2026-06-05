import { Router, Request, Response, NextFunction } from 'express';
import { getStations } from '../services/weather';

const router = Router();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const stations = await getStations();
    res.json(stations);
  } catch (err) {
    next(err);
  }
});

export default router;
