import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import PredictionPage from './pages/PredictionPage';
import ModelPage from './pages/ModelPage';
const navItems = [{ to: '/', label: 'Home' },{ to: '/dashboard', label: 'Dashboard' },{ to: '/predict', label: 'Prediction' },{ to: '/models', label: 'Model Performance' }];
function App() {
  return <div className="min-h-screen bg-slate-950 text-slate-100"><header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur"><div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4"><h1 className="text-lg font-semibold">AI Climate Migration Predictor</h1><nav className="flex gap-4 text-sm">{navItems.map((item) => <Link key={item.to} to={item.to} className="rounded-md px-3 py-2 hover:bg-slate-800">{item.label}</Link>)}</nav></div></header><main className="mx-auto max-w-6xl px-6 py-8"><Routes><Route path="/" element={<HomePage />} /><Route path="/dashboard" element={<DashboardPage />} /><Route path="/predict" element={<PredictionPage />} /><Route path="/models" element={<ModelPage />} /></Routes></main></div>;
}
export default App;
