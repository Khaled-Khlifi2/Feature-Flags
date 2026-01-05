import express from 'express';
import cors from 'cors';
import { router as flagRoutes } from './routes/flags.js';
import { router as evalRoutes } from './routes/evaluation.js';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/flags', flagRoutes);
app.use('/evaluate', evalRoutes);

app.listen(3000, () => console.log('Backend running on http://localhost:3000'));