const PDFDocument = require('pdfkit');

function buildPredictionReport(payload) {
  return new Promise((resolve) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));

    doc.fontSize(18).text('Climate Migration Prediction Report', { underline: true });
    doc.moveDown();
    doc.fontSize(12).text(`Region: ${payload.region}`);
    doc.text(`Model: ${payload.modelType}`);
    doc.text(`Generated: ${new Date().toISOString()}`);
    doc.moveDown();

    doc.fontSize(14).text('Prediction Summary');
    doc.fontSize(12).text(`Migration Intensity: ${payload.migrationIntensity}`);
    doc.text(`Risk Score: ${(payload.riskScore * 100).toFixed(1)}%`);
    doc.text(`Risk Label: ${payload.riskLabel}`);
    doc.moveDown();

    doc.fontSize(14).text('Input Climate and Socio-Economic Factors');
    doc.fontSize(12).text(`Average Temperature: ${payload.avgTemperature}`);
    doc.text(`Rainfall (mm): ${payload.rainfallMm}`);
    doc.text(`Drought Index: ${payload.droughtIndex}`);
    doc.text(`Flood Frequency: ${payload.floodFrequency}`);
    doc.text(`Population Density: ${payload.populationDensity}`);
    doc.text(`Agriculture Dependency: ${payload.agricultureDependency}`);
    doc.moveDown();

    doc.fontSize(12).text(
      'Interpretation: Higher drought, flood stress, and climate variability combined with high agriculture dependency may increase migration pressure.',
      { align: 'left' }
    );

    doc.end();
  });
}

module.exports = { buildPredictionReport };
