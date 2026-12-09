"""Collect the measured results written by the notebook into one JSON file for the slide generator.
Run from the project root:  python presentation/export_deck_data.py"""
import json
from pathlib import Path
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
T = ROOT / "outputs" / "tables"
m = pd.read_csv(T / "all_model_metrics.csv")
meta = json.loads((ROOT / "outputs" / "models" / "dashboard_metadata.json").read_text())

def get(module, model, split, metric):
    v = m[(m.module == module) & (m.model == model) & (m.split == split) & (m.metric == metric)].value
    return float(v.iloc[0])

clf = pd.read_csv(T / "classification_results.csv", index_col=0)
reg = pd.read_csv(T / "regression_results.csv", index_col=0)
audit = pd.read_csv(T / "regression_cleaning_audit.csv")
km = pd.read_csv(T / "kmeans_model_selection_agroclimatic.csv", index_col=0)
rob = pd.read_csv(T / "robustness_results.csv")
abl = pd.read_csv(T / "regression_rainfall_ablation.csv", index_col=0)
dist = pd.read_csv(T / "cluster_profiles_district_portfolio.csv", index_col=0)
agro = pd.read_csv(T / "cluster_profiles_agroclimatic.csv", index_col=0)
per_crop = pd.read_csv(T / "regression_per_crop_test.csv")

dist_sil = m[(m.module == "clustering") & m.model.str.startswith("KMeans district")]
k_fine = int(km.loc[3:].silhouette.idxmax())
data = dict(
    clf={n: dict(acc=r.accuracy, f1=r.macro_f1, cv=r.cv_macro_f1_mean, lo=r.acc_ci_low, hi=r.acc_ci_high,
                 n_correct=int(round(r.accuracy * 330))) for n, r in clf.iterrows()},
    mcnemar_p=get("classification", "NB vs KNN", "test", "mcnemar_p"),
    deployed=meta["deployed_model"], threshold=meta["low_conf_threshold"],
    top3=get("decision_support", meta["deployed_model"], "test", "top3_accuracy"),
    coverage=get("decision_support", meta["deployed_model"], "test", "coverage_at_threshold"),
    reg={n: dict(MAE=r.MAE, RMSE=r.RMSE, R2=r.R2, MdAPE=r.MdAPE_pct) for n, r in reg.iterrows()},
    selected_reg=meta["selected_regressor"], dash_reg=meta["best_regressor"],
    audit=[dict(step=r.step, rows=int(r.rows_remaining), removed=int(r.rows_removed)) for _, r in audit.iterrows()],
    abl=dict(without=float(abl.MAE.iloc[0]), with_=float(abl.MAE.iloc[1])),
    km=dict(k_opt=int(km.silhouette.idxmax()), sil_opt=float(km.silhouette.max()), ari_opt=float(km.ARI_vs_crop[km.silhouette.idxmax()]),
            k_fine=k_fine, sil_fine=float(km.silhouette[k_fine]), nmi_fine=float(km.NMI_vs_crop[k_fine]), ari_fine=float(km.ARI_vs_crop[k_fine])),
    district=dict(n=int(dist.n_districts.sum()), k=len(dist), sil=float(dist_sil.value.iloc[-1]),
                  profiles=[dict(n=int(r.n_districts), crops=r.top_crops_by_area_share, states=r.most_common_states) for _, r in dist.iterrows()]),
    agro_profiles=[dict(c=int(c), n=int(r.n_records), crops=r.dominant_crops, desc=r.interpretation) for c, r in agro.iterrows()],
    rob={kind: {model: {str(l): float(a) for l, a in zip(g.level, g.acc_mean)} for model, g in d.groupby("model")} for kind, d in rob.groupby("kind")},
    per_crop={r.crop: dict(model=r.MAE_model, base=r.MAE_baseline) for _, r in per_crop.iterrows() if r.crop in ("Rice", "Maize", "Wheat", "Groundnut")},
    beats_baseline_share=float((per_crop.MAE_model < per_crop.MAE_baseline).mean()), n_per_crop=len(per_crop),
)
(ROOT / "presentation" / "deck_data.json").write_text(json.dumps(data, indent=1))
print(json.dumps({k: data[k] for k in ("deployed", "threshold", "top3", "coverage", "mcnemar_p", "km", "abl")}, indent=1))
