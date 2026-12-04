import express from 'express';
import cors from 'cors';
import auth from './routes/auth.js';
import services from './routes/services.js';
import { customers, vehicles, spareparts } from './routes/resources.js';
import { requireAuth } from './middleware/auth.js';

const app = express();

const origins = (process.env.CORS_ORIGIN || '*').split(',').map((s) => s.trim());
app.use(cors({ origin: origins.includes('*') ? true : origins }));
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api', auth);
app.use('/api/customers', requireAuth, customers);
app.use('/api/vehicles', requireAuth, vehicles);
app.use('/api/spareparts', requireAuth, spareparts);
app.use('/api/services', requireAuth, services);

app.use((req, res) => res.status(404).json({ message: 'Endpoint tidak ditemukan' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan di server' });
});

export default app;