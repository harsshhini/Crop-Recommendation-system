"""
Smart Agriculture — Crop Classification Dashboard (demo)

Run from the project root:
    streamlit run app/dashboard.py

Uses only the models and metadata saved by the notebook in outputs/models/.
"""
import json
from pathlib import Path

import numpy as np
import pandas as pd
import joblib
import shap
import streamlit as st
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parents[1]
MOD = ROOT / "outputs" / "models"
BLUE, ORANGE, INK2 = "#2a78d6", "#eb6834", "#52514e"

st.set_page_config(page_title="Smart Agriculture Dashboard", page_icon="🌾", layout="wide")


@st.cache_resource
def load():
    meta = json.loads((MOD / "dashboard_metadata.json").read_text())
    clf = joblib.load(MOD / "crop_classifier_deployed.joblib")
    nb = joblib.load(MOD / "crop_classifier_naive_bayes.joblib")
    knn = joblib.load(MOD / "crop_classifier_knn.joblib")
    km = joblib.load(MOD / "agroclimatic_kmeans.joblib")
    reg = joblib.load(MOD / "yield_regressor.joblib")
    explainer = shap.TreeExplainer(clf.named_steps["model"])
    return meta, clf, nb, knn, km, reg, explainer


meta, clf, nb, knn, km, reg, explainer = load()
FEATURES, CLASSES, THRESH = meta["features"], meta["classes"], meta["low_conf_threshold"]
RANGES = meta["feature_ranges"]
LABELS = {"N": "Nitrogen N", "P": "Phosphorus P", "K": "Potassium K", "temperature": "Temperature (°C)",
          "humidity": "Relative humidity (%)", "ph": "Soil pH", "rainfall": "Rainfall (mm)"}

st.title("🌾 Smart Agriculture — Crop Classification Dashboard")
st.caption(f"Deployed model: **{meta['deployed_model']}** · test accuracy {meta['test_accuracy']:.3f} · "
           f"test macro-F1 {meta['test_macro_f1']:.3f} · low-confidence threshold {THRESH}")

with st.sidebar:
    st.header("Soil & climate inputs")
    soil = {}
    for f in FEATURES:
        lo, hi, med = RANGES[f]["min"], RANGES[f]["max"], RANGES[f]["median"]
        soil[f] = st.slider(LABELS[f], float(np.floor(lo)), float(np.ceil(hi)), float(round(med, 1)),
                            step=0.1 if f in ("ph", "temperature") else 1.0)
    st.header("Optional: district context for a yield estimate")
    ctx_df = pd.DataFrame(meta["valid_context"])
    use_ctx = st.checkbox("Provide district / season / area")
    ctx = None
    if use_ctx:
        state = st.selectbox("State", sorted(ctx_df.State_Name.unique()))
        dist = st.selectbox("District", sorted(ctx_df[ctx_df.State_Name == state].District_Name.unique()))
        season = st.selectbox("Season", sorted(ctx_df[(ctx_df.State_Name == state) & (ctx_df.District_Name == dist)].Season.unique()))
        area = st.number_input("Cultivated area (ha, district level)", min_value=1.0, value=1000.0, step=100.0)
        ctx = dict(State_Name=state, District_Name=dist, Season=season, area_ha=area)

x = pd.DataFrame([soil])[FEATURES]
proba = clf.predict_proba(x)[0]
order = np.argsort(-proba)
top3 = [(CLASSES[i], proba[i]) for i in order[:3]]
rec, conf = top3[0]

c1, c2, c3 = st.columns(3)
c1.metric("Recommended crop", rec.title())
c2.metric("Model confidence", f"{conf:.1%}")
cluster = int(km["kmeans"].predict(km["scaler"].transform(x))[0])
c3.metric("Closest agro-climatic cluster", f"Cluster {cluster}")
if conf < THRESH:
    st.warning(f"Low confidence (top-1 probability below {THRESH}). Treat the top-3 list as candidates and verify with an agronomist.")
else:
    st.success("Confident prediction (top-1 probability above the validation-chosen threshold).")

left, right = st.columns(2)
with left:
    st.subheader("Top-3 crop probabilities")
    fig, ax = plt.subplots(figsize=(5, 2.4))
    names = [t[0] for t in top3][::-1]; vals = [t[1] for t in top3][::-1]
    ax.barh(names, vals, color=[ORANGE if (n == rec and conf < THRESH) else BLUE for n in names], height=0.55)
    ax.axvline(THRESH, ls="--", color=INK2, lw=1); ax.set_xlim(0, 1.05); ax.set_xlabel("Probability")
    for s in ("top", "right"): ax.spines[s].set_visible(False)
    for y_, v in enumerate(vals): ax.text(v + 0.01, y_, f"{v:.2f}", va="center", fontsize=8)
    st.pyplot(fig, clear_figure=True)
    st.caption("Naive Bayes says **%s**, KNN says **%s** for the same input." % (
        CLASSES[int(nb.predict(x)[0])], CLASSES[int(knn.predict(x)[0])]))
with right:
    st.subheader(f"Why '{rec}'? (local SHAP)")
    xt = pd.DataFrame(clf.named_steps["prep"].transform(x), columns=FEATURES)
    sv = np.asarray(explainer.shap_values(xt))
    sv = sv[0] if sv.ndim == 3 else np.stack(sv, -1)[0]
    contrib = pd.Series(sv[:, order[0]], index=FEATURES).sort_values(key=np.abs)
    fig, ax = plt.subplots(figsize=(5, 2.8))
    ax.barh([LABELS[i] for i in contrib.index], contrib.values, color=[BLUE if v > 0 else ORANGE for v in contrib.values], height=0.55)
    ax.axvline(0, color=INK2, lw=1); ax.set_xlabel(f"Contribution to the '{rec}' score")
    for s in ("top", "right"): ax.spines[s].set_visible(False)
    st.pyplot(fig, clear_figure=True)

st.subheader("Cluster profile")
st.write(f"**Cluster {cluster}** — {meta['cluster_interpretation'][str(cluster)]}. "
         f"Crops whose records fall mostly here: {meta['cluster_dominant_crops'][str(cluster)]}.")

st.subheader("Historical yield estimate")
pc = meta["crop_map"].get(rec)
if ctx is None:
    st.info("Not shown: provide district, season and area in the sidebar. The yield model uses district context, not soil values.")
elif not meta["yield_enabled"].get(rec, False):
    st.info(f"Not shown: no reliable tonne-based yield history for '{rec}'.")
else:
    row_ok = ctx_df[(ctx_df.State_Name == ctx["State_Name"]) & (ctx_df.District_Name == ctx["District_Name"]) & (ctx_df.Season == ctx["Season"])]
    if row_ok.empty or pc not in row_ok.Crop.iloc[0]:
        st.info(f"Not shown: {pc} has no historical records for {ctx['District_Name']} ({ctx['Season']}).")
    else:
        r = pd.DataFrame([dict(State_Name=ctx["State_Name"], District_Name=ctx["District_Name"], Crop=pc, Season=ctx["Season"],
                               Crop_Year=2014, log_area=np.log1p(ctx["area_ha"]))])
        r["crop_district"] = r.Crop + "|" + r.District_Name; r["crop_season"] = r.Crop + "|" + r.Season
        y = float(reg.predict(r[meta["cat_features"] + meta["num_features"]])[0])
        st.metric(f"{pc} — {ctx['District_Name']}, {ctx['Season']}", f"{y:.2f} t/ha")
        st.caption(f"Historical district-level estimate from the {meta['best_regressor']} model (data years 1997-2014).")

st.divider()
st.caption("ℹ️ " + meta["coverage_note"])
