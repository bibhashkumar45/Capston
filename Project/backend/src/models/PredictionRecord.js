const mongoose = require('mongoose');
const predictionRecordSchema = new mongoose.Schema({
  region: { type: String, required: true, index: true },
  avgTemperature: Number, rainfallMm: Number, droughtIndex: Number, floodFrequency: Number,
  populationDensity: Number, agricultureDependency: Number, migrationIntensity: Number,
  riskScore: Number, riskLabel: { type: String, enum: ['Low', 'Medium', 'High'] },
  modelType: { type: String, enum: ['random_forest', 'gradient_boosting'], required: true }
}, { timestamps: true });
module.exports = mongoose.model('PredictionRecord', predictionRecordSchema);
