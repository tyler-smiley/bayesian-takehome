import { Router, Request, Response, NextFunction } from 'express';
import { getHistoricalWeather } from '../services/weather';

const router = Router();

/**
 * Parses a date string from a query param into YYYY-MM-DD format.
 * Accepts ISO 8601 (YYYY-MM-DD) input; other formats may produce unexpected results.
 */
function parseDateParam(param: string): string {
  return new Date(param).toISOString().slice(0, 10);
}

router.get('/:cityId', async (req: Request, res: Response, next: NextFunction) => {
  const cityId = parseInt(req.params.cityId, 10);

  if (isNaN(cityId) || cityId < 1 || cityId > 8) {
    res.status(404).json({ error: 'City not found' });
    return;
  }

  const startDate = req.query.start_date
    ? parseDateParam(String(req.query.start_date))
    : undefined;
  const endDate = req.query.end_date
    ? parseDateParam(String(req.query.end_date))
    : undefined;

  try {
    const data = await getHistoricalWeather(cityId, startDate, endDate);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
