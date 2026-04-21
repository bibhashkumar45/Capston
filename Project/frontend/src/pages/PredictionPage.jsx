import { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import {
  createPrediction,
  fetchRealtimeClimate,
  simulateScenario,
  downloadPredictionReport
} from '../services/api';

const initialForm = {
  region: 'South Delta',
  modelType: 'random_forest',
  avgTemperature: 29.1,
  rainfallMm: 910,
  droughtIndex: 0.34,
  floodFrequency: 3.1,
  populationDensity: 440,
  agricultureDependency: 0.45
};

const regionProfiles = {
  'South Delta': {
    avgTemperature: 29.1,
    rainfallMm: 910,
    droughtIndex: 0.34,
    floodFrequency: 3.1,
    populationDensity: 440,
    agricultureDependency: 0.45
  },
  'Highland Rim': {
    avgTemperature: 24.1,
    rainfallMm: 690,
    droughtIndex: 0.4,
    floodFrequency: 1.4,
    populationDensity: 278,
    agricultureDependency: 0.43
  },
  'Arid Plains': {
    avgTemperature: 32.4,
    rainfallMm: 395,
    droughtIndex: 0.57,
    floodFrequency: 1.1,
    populationDensity: 340,
    agricultureDependency: 0.59
  },
  'Coastal Belt': {
    avgTemperature: 28,
    rainfallMm: 1180,
    droughtIndex: 0.29,
    floodFrequency: 4.2,
    populationDensity: 552,
    agricultureDependency: 0.29
  },
  'River Basin': {
    avgTemperature: 26.8,
    rainfallMm: 860,
    droughtIndex: 0.36,
    floodFrequency: 2.6,
    populationDensity: 422,
    agricultureDependency: 0.49
  }
};

export default function PredictionPage() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [scenarios, setScenarios] = useState([]);
  const [activeAction, setActiveAction] = useState('');

  const handleChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: key === 'region' || key === 'modelType' ? value : Number(value)
    }));
  };

  const applyRegionProfile = (region) => {
    const profile = regionProfiles[region];
    if (!profile) return;
    setForm((prev) => ({
      ...prev,
      region,
      ...profile
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setActiveAction('predict');
    try {
      const response = await createPrediction(form);
      setResult(response.prediction);
    } catch (err) {
      setError(err.response?.data?.error || 'Prediction failed');
    } finally {
      setActiveAction('');
    }
  };

  const loadRealtimeClimate = async () => {
    setError('');
    setActiveAction('realtime');
    try {
      const climate = await fetchRealtimeClimate(form.region);
      setForm((prev) => ({
        ...prev,
        region: climate.region,
        avgTemperature: climate.avgTemperature,
        rainfallMm: climate.rainfallMm,
        droughtIndex: climate.droughtIndex,
        floodFrequency: climate.floodFrequency
      }));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch climate data');
    } finally {
      setActiveAction('');
    }
  };

  const runScenario = async () => {
    setError('');
    setActiveAction('scenario');
    try {
      const response = await simulateScenario({
        baseInput: form,
        years: 5,
        yearlyDelta: {
          avgTemperature: 0.2,
          rainfallMm: -20,
          droughtIndex: 0.01,
          floodFrequency: 0.05
        }
      });
      setScenarios(response.scenarios || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Scenario simulation failed');
    } finally {
      setActiveAction('');
    }
  };

  const exportReport = async () => {
    if (!result) return;
    setActiveAction('report');
    try {
      const pdfBlob = await downloadPredictionReport({ ...form, ...result });
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${form.region.replace(/\s+/g, '_')}_risk_report.pdf`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.error || 'PDF export failed');
    } finally {
      setActiveAction('');
    }
  };

  const runDemoFlow = async () => {
    setError('');
    setActiveAction('demo');
    try {
      const profile = regionProfiles[form.region];
      const demoInput = { ...form, ...profile };
      setForm(demoInput);

      const predictionResponse = await createPrediction(demoInput);
      setResult(predictionResponse.prediction);

      const scenarioResponse = await simulateScenario({
        baseInput: demoInput,
        years: 5,
        yearlyDelta: {
          avgTemperature: 0.2,
          rainfallMm: -20,
          droughtIndex: 0.01,
          floodFrequency: 0.05
        }
      });
      setScenarios(scenarioResponse.scenarios || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Demo flow failed');
    } finally {
      setActiveAction('');
    }
  };

  const scenarioChartData = useMemo(
    () =>
      scenarios.map((step) => ({
        year: `+${step.yearOffset}`,
        intensity: step.prediction.migrationIntensity,
        riskPercent: Number((step.prediction.riskScore * 100).toFixed(1))
      })),
    [scenarios]
  );

  const keyDrivers = useMemo(() => {
    if (!result) return [];
    const drivers = [
      { name: 'Temperature stress', value: form.avgTemperature / 40 },
      { name: 'Drought pressure', value: form.droughtIndex },
      { name: 'Flood exposure', value: form.floodFrequency / 5 },
      { name: 'Agriculture dependency', value: form.agricultureDependency },
      { name: 'Population density pressure', value: form.populationDensity / 600 }
    ];

    return drivers
      .map((item) => ({ ...item, score: Number((Math.min(item.value, 1) * 100).toFixed(1)) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [form, result]);

  const recommendation = useMemo(() => {
    if (!result) return '';
    if (result.riskLabel === 'High') {
      return 'Immediate adaptation planning recommended: strengthen flood protection, diversify livelihoods, and pre-position social support.';
    }
    if (result.riskLabel === 'Medium') {
      return 'Start preventive action: monitor vulnerable households, improve water management, and run seasonal migration preparedness plans.';
    }
    return 'Maintain resilience programs and monitor indicators quarterly to detect rising risk early.';
  }, [result]);

  const liveRiskPreview = useMemo(() => {
    const temperatureStress = Math.min(form.avgTemperature / 40, 1);
    const droughtStress = Math.min(form.droughtIndex, 1);
    const floodStress = Math.min(form.floodFrequency / 5, 1);
    const populationStress = Math.min(form.populationDensity / 600, 1);
    const agricultureStress = Math.min(form.agricultureDependency, 1);
    const score =
      temperatureStress * 0.24 +
      droughtStress * 0.24 +
      floodStress * 0.2 +
      populationStress * 0.16 +
      agricultureStress * 0.16;
    return Math.min(Math.max(score, 0), 1);
  }, [form]);

  const previewLabel = liveRiskPreview >= 0.7 ? 'High' : liveRiskPreview >= 0.4 ? 'Medium' : 'Low';
  const previewColor =
    liveRiskPreview >= 0.7 ? 'from-red-500 to-rose-600' : liveRiskPreview >= 0.4 ? 'from-amber-500 to-orange-600' : 'from-emerald-500 to-green-600';

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-cyan-950/40 to-indigo-950/50 p-6">
        <p className="text-xs uppercase tracking-widest text-cyan-300">AI Decision Support Console</p>
        <h2 className="mt-2 text-2xl font-semibold text-white">Climate Migration Risk Studio</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-300">
          Select a region, run prediction, compare future scenarios, and generate policy-ready reports in one workflow.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-700 bg-slate-900/90 p-6 shadow-lg shadow-cyan-950/20">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Run Prediction</h2>
            <span className="rounded-full border border-slate-600 bg-slate-950 px-3 py-1 text-xs text-slate-300">Interactive Form</span>
          </div>

          <div className="rounded-lg border border-slate-700 bg-slate-950/70 p-3">
            <p className="text-xs uppercase tracking-wide text-slate-400">Quick Region Presets</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.keys(regionProfiles).map((regionName) => (
                <button
                  key={regionName}
                  type="button"
                  onClick={() => applyRegionProfile(regionName)}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    form.region === regionName
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                      : 'border-slate-600 bg-slate-800/70 text-slate-200 hover:border-slate-400'
                  }`}
                >
                  {regionName}
                </button>
              ))}
            </div>
          </div>

          {Object.entries(form).map(([key, value]) => (
            key === 'region' ? (
              <label key={key} className="block text-sm text-slate-300">
                <span className="mb-1 block">{key}</span>
                <select
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
                  value={value}
                  onChange={(e) => applyRegionProfile(e.target.value)}
                >
                  {Object.keys(regionProfiles).map((regionName) => (
                    <option key={regionName} value={regionName}>
                      {regionName}
                    </option>
                  ))}
                </select>
              </label>
            ) : key === 'modelType' ? (
              <label key={key} className="block text-sm text-slate-300">
                <span className="mb-1 block">{key}</span>
                <select
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
                  value={value}
                  onChange={(e) => handleChange(key, e.target.value)}
                >
                  <option value="random_forest">random_forest</option>
                  <option value="gradient_boosting">gradient_boosting</option>
                </select>
              </label>
            ) : (
              <label key={key} className="block text-sm text-slate-300">
                <span className="mb-1 block">{key}</span>
                <input
                  className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2"
                  value={value}
                  onChange={(e) => handleChange(key, e.target.value)}
                  type="number"
                  step="any"
                />
              </label>
            )
          ))}
          <div className="rounded-lg border border-slate-700 bg-slate-950/70 p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wide text-slate-400">Live Risk Preview</p>
              <span className="text-sm font-semibold text-slate-200">{previewLabel}</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full bg-gradient-to-r ${previewColor} transition-all duration-300`}
                style={{ width: `${(liveRiskPreview * 100).toFixed(1)}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-300">
              Estimated risk from current inputs: <strong>{(liveRiskPreview * 100).toFixed(1)}%</strong>
            </p>
          </div>

          <div className="rounded-lg border border-slate-700 bg-slate-950/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Interactive Controls</p>
            <p className="mt-1 text-sm text-slate-300">
              Use one-click actions for quick demo, live climate fetch, prediction, and policy simulation.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => applyRegionProfile(form.region)}
                className="rounded-md bg-slate-600 px-4 py-2 text-left"
              >
                Load Sample for Region
              </button>
              <button
                type="button"
                onClick={runDemoFlow}
                disabled={activeAction !== ''}
                className="rounded-md bg-emerald-600 px-4 py-2 text-left disabled:cursor-not-allowed disabled:opacity-60"
              >
                {activeAction === 'demo' ? 'Running Demo...' : 'Demo Mode (Auto Predict + Simulate)'}
              </button>
              <button
                type="submit"
                disabled={activeAction !== '' && activeAction !== 'predict'}
                className="rounded-md bg-cyan-500 px-4 py-2 text-left font-medium text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {activeAction === 'predict' ? 'Predicting...' : 'Predict Risk'}
              </button>
              <button
                type="button"
                onClick={loadRealtimeClimate}
                disabled={activeAction !== ''}
                className="rounded-md bg-slate-700 px-4 py-2 text-left disabled:cursor-not-allowed disabled:opacity-60"
              >
                {activeAction === 'realtime' ? 'Fetching Live Data...' : 'Use Real-Time Climate'}
              </button>
              <button
                type="button"
                onClick={runScenario}
                disabled={activeAction !== ''}
                className="rounded-md bg-indigo-600 px-4 py-2 text-left disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
              >
                {activeAction === 'scenario' ? 'Simulating...' : 'Simulate 5-Year Scenario'}
              </button>
            </div>
          </div>
          {error ? <p className="text-red-400">{error}</p> : null}
        </form>

        <div className="rounded-2xl border border-slate-700 bg-slate-900/90 p-6 shadow-lg shadow-indigo-950/20">
          <h3 className="text-lg font-semibold">Prediction Output</h3>
          {!result ? (
            <p className="mt-4 text-slate-300">Submit climate conditions to view risk and intensity.</p>
          ) : (
            <div className="mt-4 space-y-4 text-slate-200">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Risk Label</p>
                  <p className="mt-1 text-xl font-semibold">{result.riskLabel}</p>
                </div>
                <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Risk Score</p>
                  <p className="mt-1 text-xl font-semibold">{(result.riskScore * 100).toFixed(1)}%</p>
                </div>
                <div className="rounded-lg border border-slate-700 bg-slate-950 p-3">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Migration Intensity</p>
                  <p className="mt-1 text-xl font-semibold">{result.migrationIntensity}</p>
                </div>
              </div>
              <p><strong>Region:</strong> {result.region}</p>
              <p><strong>Model:</strong> {result.modelType}</p>
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-100">
                <strong>Decision Recommendation:</strong> {recommendation}
              </div>
              <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-3">
                <p className="text-sm font-medium text-cyan-100">Top Contributing Factors (Explainability)</p>
                <ul className="mt-2 space-y-1 text-sm text-cyan-50">
                  {keyDrivers.map((driver) => (
                    <li key={driver.name}>
                      {driver.name}: <strong>{driver.score}%</strong>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={exportReport}
                disabled={activeAction !== ''}
                className="rounded-md bg-emerald-600 px-4 py-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {activeAction === 'report' ? 'Preparing PDF...' : 'Download PDF Report'}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-700 bg-slate-900/90 p-6 shadow-lg shadow-violet-950/20">
        <h3 className="text-lg font-semibold">Scenario Simulation (5 Years)</h3>
        {!scenarios.length ? (
          <p className="mt-3 text-slate-300">
            Run simulation to project future migration intensity under worsening climate assumptions.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scenarioChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="year" stroke="#cbd5e1" />
                  <YAxis yAxisId="left" stroke="#22c55e" />
                  <YAxis yAxisId="right" orientation="right" stroke="#f97316" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="intensity" stroke="#22c55e" strokeWidth={2} />
                  <Line yAxisId="right" type="monotone" dataKey="riskPercent" stroke="#f97316" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {scenarios.map((step) => (
                <div key={step.yearOffset} className="rounded-lg border border-slate-700 bg-slate-950 p-4 text-sm">
                  <p className="text-xs uppercase tracking-wide text-slate-400">Year +{step.yearOffset}</p>
                  <p className="mt-2 text-base font-semibold text-slate-100">{step.prediction.riskLabel} Risk</p>
                  <p className="mt-1 text-slate-300">Intensity: {step.prediction.migrationIntensity}</p>
                  <p className="text-slate-300">Risk Score: {(step.prediction.riskScore * 100).toFixed(1)}%</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
