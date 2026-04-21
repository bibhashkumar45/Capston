const express = require('express');
const { getRegionalRiskSummary } = require('../controllers/analyticsController');
const router = express.Router();
router.get('/risk-summary', getRegionalRiskSummary);
module.exports = router;
