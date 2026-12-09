# Data sources, licences, attribution and manual download procedure

All hashes below are SHA-256 of the exact files used. The notebook verifies them at run time (Section 5) and prints `OK` or `MISMATCH`.

## 1. Crop Recommendation dataset (classification + clustering)

| Item | Value |
|---|---|
| Official source | Kaggle — Atharva Ingle, *Crop Recommendation Dataset*: https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset |
| Copy used | The dataset author's own GitHub project *Harvestify* (github.com/Gladiator07/Harvestify), file `Data-processed/crop_recommendation.csv`, commit `aac427c1dc6adbadd4d8f16e77e74d6e323d39a1` |
| Pinned URL | https://raw.githubusercontent.com/Gladiator07/Harvestify/aac427c1dc6adbadd4d8f16e77e74d6e323d39a1/Data-processed/crop_recommendation.csv |
| File in project | `data/raw/Crop_recommendation.csv` (renamed to the Kaggle file name; content unchanged) |
| SHA-256 | `808e1d84a544647f1ab2fdae04f434b1842692d6be09eee18a5c2d43eb78d77c` |
| Shape | 2,200 rows × 8 columns: `N, P, K, temperature, humidity, ph, rainfall, label`; 22 crops × 100 rows |
| Licence / redistribution | The Harvestify repository is licensed **GPL-3.0** (copy: `documentation/LICENSE_Harvestify_GPL-3.0.txt`), which permits redistribution with the licence. Check the Kaggle page for the licence it lists there before publishing outside a course. |
| Attribution | Ingle, A. (2020). Crop Recommendation Dataset. Kaggle. |

**Why not Kaggle directly?** `www.kaggle.com` was blocked (HTTP 403 at the proxy) in the build environment.

**Manual procedure:** sign in to Kaggle → open the dataset page above → *Download* → unzip → place `Crop_recommendation.csv` in `data/raw/`. Compute `sha256sum data/raw/Crop_recommendation.csv`; if it differs from the hash above, the notebook prints `MISMATCH` and still runs, but results may differ slightly.

## 2. District-wise, season-wise crop production statistics (yield regression + district clustering)

| Item | Value |
|---|---|
| Official source | Open Government Data Platform India: https://www.data.gov.in/catalog/district-wise-season-wise-crop-production-statistics-0 |
| Publisher | Directorate of Economics and Statistics, Ministry of Agriculture & Farmers Welfare, Government of India |
| Copy used | Unmodified mirror in *Harvestify*: `Data-raw/raw_districtwise_yield_data.csv`, commit `aac427c…` |
| Pinned URL | https://raw.githubusercontent.com/Gladiator07/Harvestify/aac427c1dc6adbadd4d8f16e77e74d6e323d39a1/Data-raw/raw_districtwise_yield_data.csv |
| File in project | `data/raw/district_wise_crop_production_1997_2015.csv` |
| SHA-256 | `2c4493e6de51b54699255b25752ab40eaaec56d2eae8f5b4b3980eef4c214059` |
| Shape | 246,091 rows × 7 columns: `State_Name, District_Name, Crop_Year, Season, Crop, Area, Production`; 33 states, 646 districts, 124 crop names, 1997–2015 |
| Units | Area in hectares; Production in tonnes, **except** coconut (number of nuts) and cotton/kapas/jute/mesta/sannhamp (bales) |
| Licence | Government Open Data License – India (GODL): free use and redistribution with attribution |
| Attribution | "Source: Directorate of Economics and Statistics, MoA&FW, Government of India, via data.gov.in" |

**Why a mirror?** `www.data.gov.in` was not reachable from the build environment.

**Manual procedure:** open the catalogue page above → choose the *District-wise, season-wise crop production statistics* resource → *Download* as CSV (data.gov.in may require a free login or API key) → save as `data/raw/district_wise_crop_production_1997_2015.csv`. Newer releases on data.gov.in may cover more years or use different column names; the notebook expects the seven columns listed above.

## 3. Crop yield in Indian states (supplementary; rainfall only)

| Item | Value |
|---|---|
| Source | https://github.com/jainvandan7/crop-yield-ml (code for "Crop Yield Prediction Using Machine Learning Techniques: A Way to Smart Agriculture", IEEE Xplore doc. 11254098) |
| Pinned URL | https://raw.githubusercontent.com/jainvandan7/crop-yield-ml/a19133f1578a24eb6fcaeac255fcd03520757608/crop_yield_in_indian_states.csv |
| SHA-256 | `1d5a7362c990c37ca4a20ab1fff40ff44159bd8eded7c49b08857b0dd254efa8` |
| Shape | 19,689 rows; state-level, 1997–2020 |
| Redistribution | The repository has **no licence file**, so this CSV is **not included** in the dataset ZIP. The notebook downloads it automatically to `data/external_not_redistributed/`. If the download fails, the rainfall ablation is skipped and everything else still runs. |
| Used for | Only the state-year `Annual_Rainfall` (mm), joined on (State, Crop_Year) |

**Audit findings (measured in the notebook, Section 8.3):**
- `Fertilizer / Area` and `Pesticide / Area` are identical for every row within a year (within-year standard deviation = 0): both columns are Area × one national constant per year and carry no extra information. They are not used.
- The file's own `Yield` column differs from `Production / Area` in most rows; it is not used.
- Rainfall could not be matched for Andaman & Nicobar Islands, Chandigarh, Dadra & Nagar Haveli and Rajasthan (absent from the supplementary file).

## Processed files (`data/processed/`)

| File | Created by | Description |
|---|---|---|
| `crop_recommendation_with_splits.csv` | Notebook §8.1 | Original 2,200 rows + `split` column (train / validation / test, stratified 70/15/15, seed 42) |
| `district_crop_yield_clean_1997_2014.csv` | Notebook §8.2 | Cleaned district records with `yield_t_per_ha`, `log_area`, `log_yield`, chronological `split`, `is_outlier`. Rainfall column deliberately not included (derived from the non-redistributable file). |
| `district_portfolio_clusters.csv` | Notebook §11B | District → crop-portfolio cluster assignment |

See `documentation/PREPROCESSING_NOTES.md` for every cleaning step and its row counts, and `documentation/DATA_DICTIONARY.md` for column definitions.
