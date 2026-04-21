import { useEffect, useState } from 'react';
export default function ModelPage() {
  const [metadata, setMetadata] = useState(null);
  useEffect(() => { fetch('/model-metadata.json').then((response) => response.json()).then(setMetadata).catch(() => setMetadata(null)); }, []);
  const metrics = metadata?.metrics || {}; const featureList = metadata?.features || [];
  return <section className="space-y-6"><article className="rounded-xl border border-slate-800 bg-slate-900 p-5"><h2 className="text-xl font-semibold">Model Performance</h2>{!Object.keys(metrics).length ? <p className="mt-3 text-slate-300">Run training first to generate metadata.</p> : <div className="mt-4 grid gap-4 md:grid-cols-2">{Object.entries(metrics).map(([name, values]) => <div key={name} className="rounded-lg border border-slate-700 bg-slate-950 p-4"><h3 className="font-semibold">{name}</h3><p className="mt-2">Accuracy: {values.accuracy}</p><p>RMSE: {values.rmse}</p></div>)}</div>}</article><article className="rounded-xl border border-slate-800 bg-slate-900 p-5"><h2 className="text-xl font-semibold">Explainability</h2><p className="mt-2 text-slate-300">Top contributing factors from engineered climate + socio-economic features:</p><ul className="mt-3 list-disc space-y-1 pl-5 text-slate-200">{featureList.map((feature) => <li key={feature}>{feature}</li>)}</ul></article></section>;
}
