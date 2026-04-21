const PredictionRecord = require('../models/PredictionRecord');
const { predictMigrationRisk } = require('../services/mlService');
const { fetchRealtimeClimate } = require('../services/climateService');
const { buildPredictionReport } = require('../services/reportService');
const requiredFields = ['region','avgTemperature','rainfallMm','droughtIndex','floodFrequency','populationDensity','agricultureDependency'];
function validatePayload(body) { return requiredFields.filter((field) => body[field] === undefined || body[field] === null); }
async function createPrediction(req, res) {
  try {
    const missing = validatePayload(req.body);
    if (missing.length > 0) return res.status(400).json({ error: `Missing fields: ${missing.join(', ')}` });
    const modelType = req.body.modelType || 'random_forest';
    const result = await predictMigrationRisk({ ...req.body, modelType });
    const saved = await PredictionRecord.create({ ...req.body, modelType, migrationIntensity: result.migrationIntensity, riskScore: result.riskScore, riskLabel: result.riskLabel });
    return res.status(201).json({ prediction: result, savedRecord: saved });
  } catch (error) { return res.status(500).json({ error: error.message }); }
}
async function listPredictions(_req, res) { const records = await PredictionRecord.find().sort({ createdAt: -1 }).limit(300); res.json(records); }
async function getRealtimeClimate(req, res) {
  try {
    const { region } = req.query;
    if (!region) return res.status(400).json({ error: 'Region query parameter is required' });
    const climate = await fetchRealtimeClimate(region);
    return res.json(climate);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
async function simulateScenario(req, res) {
  try {
    const { baseInput, yearlyDelta, years = 5 } = req.body;
    const missing = validatePayload(baseInput || {});
    if (missing.length > 0) return res.status(400).json({ error: `Missing baseInput fields: ${missing.join(', ')}` });

    const steps = [];
    const modelType = baseInput.modelType || 'random_forest';
    for (let year = 1; year <= Number(years); year += 1) {
      const scenarioInput = {
        ...baseInput,
        modelType,
        avgTemperature: Number(baseInput.avgTemperature) + Number(yearlyDelta?.avgTemperature || 0) * year,
        rainfallMm: Number(baseInput.rainfallMm) + Number(yearlyDelta?.rainfallMm || 0) * year,
        droughtIndex: Number(baseInput.droughtIndex) + Number(yearlyDelta?.droughtIndex || 0) * year,
        floodFrequency: Number(baseInput.floodFrequency) + Number(yearlyDelta?.floodFrequency || 0) * year
      };
      const prediction = await predictMigrationRisk(scenarioInput);
      steps.push({ yearOffset: year, input: scenarioInput, prediction });
    }

    return res.json({ region: baseInput.region, modelType, years: Number(years), scenarios: steps });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
async function downloadPredictionReport(req, res) {
  try {
    const payload = req.body;
    const missing = validatePayload(payload || {});
    if (missing.length > 0) return res.status(400).json({ error: `Missing fields for report: ${missing.join(', ')}` });
    if (payload.migrationIntensity === undefined || payload.riskScore === undefined || !payload.riskLabel) {
      return res.status(400).json({ error: 'Report requires prediction output fields' });
    }
    const buffer = await buildPredictionReport(payload);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${payload.region.replace(/\s+/g, '_')}_risk_report.pdf"`);
    return res.send(buffer);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
module.exports = { createPrediction, listPredictions, getRealtimeClimate, simulateScenario, downloadPredictionReport };
