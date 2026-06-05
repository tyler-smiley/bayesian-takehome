import express from 'express';
import { config } from './config';
import { configureCors } from './middleware/cors';
import { responseLimit } from './middleware/responseLimit';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';
import stationsRouter from './routes/stations';
import currentRouter from './routes/current';
import historicalRouter from './routes/historical';

const app = express();

app.use(express.json());
app.use(requestLogger());
app.use(configureCors());
app.use(responseLimit());

app.use('/api/stations', stationsRouter);
app.use('/api/current', currentRouter);
app.use('/api/historical', historicalRouter);

app.use(errorHandler);

app.listen(config.PORT, () => {
  console.log(`Weather dashboard API running on http://localhost:${config.PORT}`);
});

export default app;
