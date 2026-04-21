export default function HomePage() {
  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-slate-950 p-8">
        <p className="inline-block rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200">
          Evaluation Ready Demo
        </p>
        <h2 className="mt-4 text-3xl font-semibold">Predict Climate-Induced Migration Risk</h2>
        <p className="mt-4 max-w-3xl text-slate-300">
          This platform combines climate signals (temperature, rainfall, drought, flood frequency) with
          socio-economic indicators (population density, agriculture dependency) to estimate migration
          intensity and classify risk levels by region.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          'Data Layer: preprocessing with lag and rolling features',
          'ML Engine: Random Forest + Gradient Boosting',
          'Visualization Layer: charts, trends, and regional map'
        ].map((item) => (
          <article key={item} className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-slate-300">
            {item}
          </article>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
          <p className="text-xs uppercase tracking-wide text-emerald-300">Feature Quality</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-100">Lag + Rolling Features</p>
          <p className="mt-2 text-sm text-emerald-50">Captures temporal climate behavior instead of static-only inputs.</p>
        </article>
        <article className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-5">
          <p className="text-xs uppercase tracking-wide text-indigo-300">Decision Utility</p>
          <p className="mt-2 text-2xl font-semibold text-indigo-100">Scenario Simulation</p>
          <p className="mt-2 text-sm text-indigo-50">Tests future climate stress over 5 years for planning decisions.</p>
        </article>
        <article className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-5">
          <p className="text-xs uppercase tracking-wide text-amber-300">Presentation Value</p>
          <p className="mt-2 text-2xl font-semibold text-amber-100">PDF + Explainability</p>
          <p className="mt-2 text-sm text-amber-50">Exportable report and top drivers make outputs evaluator-friendly.</p>
        </article>
      </div>
    </section>
  );
}
