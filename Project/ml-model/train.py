import json
from pathlib import Path
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_squared_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
import joblib
ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT.parent / 'data' / 'climate_migration_sample.csv'
MODEL_DIR = ROOT / 'artifacts'
MODEL_DIR.mkdir(parents=True, exist_ok=True)
TARGET = 'migration_intensity'
FEATURES = ['avg_temperature','rainfall_mm','drought_index','flood_frequency','population_density','agriculture_dependency','temp_lag_1','rainfall_rolling_3']
def load_and_engineer_data(path: Path) -> pd.DataFrame:
    df = pd.read_csv(path).sort_values(['region', 'year']).reset_index(drop=True)
    for col in ['avg_temperature','rainfall_mm','drought_index','flood_frequency','population_density','agriculture_dependency']:
        df[col] = df[col].fillna(df[col].median())
    df['temp_lag_1'] = df.groupby('region')['avg_temperature'].shift(1)
    df['rainfall_rolling_3'] = df.groupby('region')['rainfall_mm'].rolling(window=3, min_periods=1).mean().reset_index(level=0, drop=True)
    df['temp_lag_1'] = df['temp_lag_1'].fillna(df['avg_temperature'])
    df['rainfall_rolling_3'] = df['rainfall_rolling_3'].fillna(df['rainfall_mm'])
    return df
def train():
    df = load_and_engineer_data(DATA_PATH)
    X, y = df[FEATURES], df[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    models = {'random_forest': RandomForestRegressor(n_estimators=250, random_state=42), 'gradient_boosting': GradientBoostingRegressor(random_state=42)}
    metrics = {}
    for model_name, model in models.items():
        pipeline = Pipeline([('imputer', SimpleImputer(strategy='median')),('scaler', StandardScaler()),('model', model)])
        pipeline.fit(X_train, y_train)
        predictions = pipeline.predict(X_test)
        rmse = float(np.sqrt(mean_squared_error(y_test, predictions)))
        threshold = np.percentile(y_test, 70)
        accuracy = float((((predictions >= threshold).astype(int)) == ((y_test >= threshold).astype(int))).mean())
        model_path = MODEL_DIR / f'{model_name}.joblib'
        joblib.dump(pipeline, model_path)
        metrics[model_name] = {'rmse': round(rmse, 4), 'accuracy': round(accuracy, 4), 'model_path': str(model_path)}
    metadata = {'features': FEATURES, 'target': TARGET, 'metrics': metrics}
    (MODEL_DIR / 'metadata.json').write_text(json.dumps(metadata, indent=2), encoding='utf-8')
    print(json.dumps(metadata, indent=2))
if __name__ == '__main__':
    train()
