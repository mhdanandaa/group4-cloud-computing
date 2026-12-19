import app from './app.js';
import { config } from './config.js';

app.listen(config.port, () => console.log(`API Bengkel jalan di port ${config.port}`));
