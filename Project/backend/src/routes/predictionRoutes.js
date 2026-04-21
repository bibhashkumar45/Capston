const express = require('express');
const {
  createPrediction,
  listPredictions,
  getRealtimeClimate,
  simulateScenario,
  downloadPredictionReport
} = require('../controllers/predictionController');
const router = express.Router();
router.get('/', listPredictions);
router.get('/realtime-climate', getRealtimeClimate);
router.post('/', createPrediction);
router.post('/scenario-simulate', simulateScenario);
router.post('/report/pdf', downloadPredictionReport);
module.exports = router;
