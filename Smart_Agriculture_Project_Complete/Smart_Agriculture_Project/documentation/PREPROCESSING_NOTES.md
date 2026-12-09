# Preprocessing notes

Every step below is implemented in `notebook/Smart_Agriculture_Crop_Classification.ipynb` and its parameters are in `experiment_config.json`. Raw files in `data/raw/` are never modified; cleaned copies go to `data/processed/`.

## A. Crop Recommendation data (classification and clustering)

| Step | Decision | Reason |
|---|---|---|
| Schema check | 7 numeric features (N, P, K, temperature, humidity, ph, rainfall), 1 categorical target (`label`, 22 classes) | — |
| Missing values / duplicates | 0 / 0 | Nothing to remove; a median imputer is still kept inside every pipeline so the models accept missing inputs (used in the robustness experiment and dashboard) |
| Invalid values | Rules: N, P, K, rainfall ≥ 0; humidity 0–100; pH 0–14; temperature −10–60 °C → 0 violations | Physically impossible values would indicate errors |
| Target distribution | Exactly 100 records per crop | Balanced; macro and weighted scores still reported |
| Outliers | IQR flags exist (mainly K for apple/grapes, rainfall for rice/papaya/coconut) but are **retained** | They are crop-specific growing regimes, not errors |
| Encoding | Target label-encoded (alphabetical order); no categorical inputs | — |
| Scaling | `StandardScaler` for Naive Bayes, KNN (distance-based) and clustering; trees use unscaled values | Scaling matters for distances, not for tree splits |
| Split | Stratified 70 / 15 / 15 (1,540 / 330 / 330), seed 42 | Train for fitting + 5-fold CV tuning, validation for model selection and the confidence threshold, test used once |
| Leakage prevention | Imputer and scaler live inside `Pipeline` + `ColumnTransformer`, so in cross-validation they are re-fitted on each training fold | Test/validation statistics never influence preprocessing |

## B. District production data (yield regression)

Row counts are taken from `outputs/tables/regression_cleaning_audit.csv`:

| Step | Rows remaining | Removed |
|---|---:|---:|
| Raw records | 246,091 | — |
| Drop missing Production | 242,361 | 3,730 |
| Drop Production = 0 (cannot be distinguished from non-reporting) | 238,838 | 3,523 |
| Drop crops not measured in tonnes (coconut in nuts; cotton(lint), kapas, jute, mesta, jute & mesta, sannhamp in bales) | 227,181 | 11,657 |
| Drop aggregate rows (Total foodgrain, Pulses total, Oilseeds total) | 226,314 | 867 |
| Drop Area < 1 ha | 226,304 | 10 |
| Drop partial year 2015 | 225,749 | 555 |
| Keep crops with ≥ 100 training records | 224,240 | 1,509 |
| Drop MAD outliers (log-yield > 5 robust deviations from crop median; medians/MADs from training years only) | 222,911 | 1,329 |

Other decisions:
- Whitespace stripped from State, District, Season and Crop (raw Season values carry trailing spaces).
- **Target:** `yield_t_per_ha = Production / Area`; models are trained on log(1 + yield) through `TransformedTargetRegressor`; all errors reported in t/ha.
- **Features:** State, District, Crop, Season, Crop_Year, log(1 + Area), plus engineered keys Crop|District and Crop|Season. `Production` and yield are never inputs.
- **Chronological split:** train 1997–2010 (175,271 rows), validation 2011–2012 (25,244), test 2013–2014 (22,396). Final test models are refitted on 1997–2012.
- **Encoding:** Linear Regression — one-hot (categories with < 10 rows pooled as "infrequent"). Tree models — scikit-learn `TargetEncoder` (internal cross-fitting) for State, District, Crop, Crop|District, Crop|Season; one-hot for Season; median imputer for numerics.
- **Sensitivity:** test metrics are also reported including the 194 test records removed by the outlier rule.

## C. Supplementary state data (rainfall only)

- Only `Annual_Rainfall` (mm) is used, joined on normalised state name + Crop_Year (lower-case, "&" → "and").
- `Fertilizer` and `Pesticide` were shown to be Area × a single national constant per year → not used.
- Its `Yield` column disagrees with Production/Area → not used.
- 92.6 % of district rows receive a rainfall value; the ablation compares models with and without rainfall on exactly those rows.

## D. Clustering inputs

- **Agro-climatic:** the seven features, standardised on all 2,200 records. Crop labels are not used to fit K-Means.
- **District portfolios:** for 1997–2010, each district's cultivated area per crop (aggregate rows removed; all units are hectares, so bale/nut crops are included here), grouped into the 15 most widespread crops + "Other", converted to shares, Hellinger-transformed (square root) and standardised.
