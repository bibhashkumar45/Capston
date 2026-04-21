const PredictionRecord = require('../models/PredictionRecord');
async function getRegionalRiskSummary(_req, res) {
  const summary = await PredictionRecord.aggregate([
    { $group: { _id: '$region', avgRiskScore: { $avg: '$riskScore' }, avgMigrationIntensity: { $avg: '$migrationIntensity' }, totalPredictions: { $sum: 1 } } },
    { $addFields: { riskLabel: { $switch: { branches: [{ case: { $gte: ['$avgRiskScore', 0.7] }, then: 'High' },{ case: { $gte: ['$avgRiskScore', 0.4] }, then: 'Medium' }], default: 'Low' } } } },
    { $sort: { avgRiskScore: -1 } }
  ]);
  res.json(summary.map((item) => ({ ...item, region: item._id, _id: undefined })));
}
module.exports = { getRegionalRiskSummary };
