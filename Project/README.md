# AI Climate Migration Predictor

## Folder Structure
- `frontend/` React + Tailwind + Recharts + Leaflet
- `backend/` Express API + MongoDB
- `ml-model/` training and inference scripts
- `data/` sample dataset

## Setup Commands
```bash
cd frontend && npm install
cd ../backend && npm install
cd ../ml-model && pip install -r requirements.txt
python train.py
```
Run backend:
```bash
cd ../backend
copy .env.example .env
npm run dev
```
Run frontend:
```bash
cd ../frontend
copy .env.example .env
npm run dev
```

## Example API Request
```http
POST /api/predictions
Content-Type: application/json

{ "region":"South Delta", "modelType":"random_forest", "avgTemperature":29.2, "rainfallMm":890, "droughtIndex":0.36, "floodFrequency":3.2, "populationDensity":452, "agricultureDependency":0.45 }
```

## Advanced Feature APIs

```http
GET /api/predictions/realtime-climate?region=South%20Delta
```

```http
POST /api/predictions/scenario-simulate
Content-Type: application/json

{
  "baseInput": { "region":"South Delta", "modelType":"random_forest", "avgTemperature":29.2, "rainfallMm":890, "droughtIndex":0.36, "floodFrequency":3.2, "populationDensity":452, "agricultureDependency":0.45 },
  "years": 5,
  "yearlyDelta": { "avgTemperature":0.2, "rainfallMm":-20, "droughtIndex":0.01, "floodFrequency":0.05 }
}
```

```http
POST /api/predictions/report/pdf
Content-Type: application/json
```

## Sample Dataset Schema
`region`, `year`, `avg_temperature`, `rainfall_mm`, `drought_index`, `flood_frequency`, `population_density`, `agriculture_dependency`, `migration_intensity`
