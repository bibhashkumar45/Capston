const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDb = require('./config/db');
const predictionRoutes = require('./routes/predictionRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Climate Migration Predictor API' }));
app.use('/api/predictions', predictionRoutes);
app.use('/api/analytics', analyticsRoutes);
const PORT = process.env.PORT || 5000;
connectDb().then(() => app.listen(PORT, () => console.log(`Server listening on port ${PORT}`))).catch((error) => {
  console.error('Failed to start backend:', error.message);
  process.exit(1);
});
