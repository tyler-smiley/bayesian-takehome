import { Router, Request, Response, NextFunction } from 'express';
import { getCurrentWeather } from '../services/weather';

const router = Router();

router.get('/:cityId', async (req: Request, res: Response, next: NextFunction) => {
  const cityId = parseInt(req.params.cityId, 10);

  if (isNaN(cityId) || cityId < 1 || cityId > 8) {
    res.status(404).json({ error: 'City not found' });
    return;
  }

  try {
    const data = await getCurrentWeather(cityId);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
