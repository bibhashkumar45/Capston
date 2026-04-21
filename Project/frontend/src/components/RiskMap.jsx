import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
const regionCoords = { 'South Delta': [22.8, 90.4], 'Highland Rim': [27.5, 85.3], 'Arid Plains': [24.6, 71.2], 'Coastal Belt': [19.1, 72.9], 'River Basin': [25.4, 83.0] };
const scoreToColor = (score) => (score >= 0.7 ? '#ef4444' : score >= 0.4 ? '#f59e0b' : '#22c55e');
export default function RiskMap({ riskSummary }) {
  return <div className="h-[380px] overflow-hidden rounded-xl border border-slate-700"><MapContainer center={[23.5, 80.0]} zoom={4} className="h-full w-full"><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />{riskSummary.map((item) => { const coords = regionCoords[item.region]; if (!coords) return null; return <CircleMarker key={item.region} center={coords} radius={6 + item.avgRiskScore * 12} pathOptions={{ color: scoreToColor(item.avgRiskScore), fillOpacity: 0.55 }}><Popup><strong>{item.region}</strong><div>Risk: {(item.avgRiskScore * 100).toFixed(1)}%</div><div>Migration: {item.avgMigrationIntensity.toFixed(0)}</div></Popup></CircleMarker>; })}</MapContainer></div>;
}
