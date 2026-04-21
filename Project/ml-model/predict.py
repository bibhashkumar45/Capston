import json, sys
from pathlib import Path
import joblib
ROOT = Path(__file__).resolve().parent
ARTIFACT_DIR = ROOT / 'artifacts'
DEFAULT_VALUES = {'avgTemperature': 28.0,'rainfallMm': 900.0,'droughtIndex': 0.35,'floodFrequency': 1.8,'populationDensity': 320.0,'agricultureDependency': 0.42,'tempLag1': 27.2,'rainfallRolling3': 910.0}
def calculate_risk_label(score: float) -> str:
    if score >= 0.7: return 'High'
    if score >= 0.4: return 'Medium'
    return 'Low'
def normalize_score(intensity: float) -> float:
    min_i, max_i = 50.0, 5000.0
    bounded = max(min(intensity, max_i), min_i)
    return (bounded - min_i) / (max_i - min_i)
def run_prediction(payload):
    model_type = payload.get('modelType', 'random_forest')
    model_path = ARTIFACT_DIR / f'{model_type}.joblib'
    if not model_path.exists():
        raise FileNotFoundError(f'Model {model_type} not found. Run python ml-model/train.py first.')
    model = joblib.load(model_path)
    features = [[float(payload.get('avgTemperature', DEFAULT_VALUES['avgTemperature'])),float(payload.get('rainfallMm', DEFAULT_VALUES['rainfallMm'])),float(payload.get('droughtIndex', DEFAULT_VALUES['droughtIndex'])),float(payload.get('floodFrequency', DEFAULT_VALUES['floodFrequency'])),float(payload.get('populationDensity', DEFAULT_VALUES['populationDensity'])),float(payload.get('agricultureDependency', DEFAULT_VALUES['agricultureDependency'])),float(payload.get('tempLag1', payload.get('avgTemperature', DEFAULT_VALUES['tempLag1']))),float(payload.get('rainfallRolling3', payload.get('rainfallMm', DEFAULT_VALUES['rainfallRolling3']))),]]
    migration_intensity = float(model.predict(features)[0])
    risk_score = normalize_score(migration_intensity)
    return {'region': payload.get('region', 'Unknown'),'migrationIntensity': round(migration_intensity, 2),'riskScore': round(risk_score, 3),'riskLabel': calculate_risk_label(risk_score),'modelType': model_type}
if __name__ == '__main__':
    payload = json.loads(sys.stdin.read().strip() or '{}')
    print(json.dumps(run_prediction(payload)))
