# Smart Agriculture Crop Classification — Project No. 42

**Explainable Multi-Task Smart Agriculture Analytics with Crop Suitability, Yield Estimation and Farm-Profile Clustering**

> *Project question:* "Preprocess soil/crop datasets, apply regression for yield prediction, compare Naive Bayes vs. KNN, ensemble boosting for accuracy and cluster farms by crop type. Demo: crop classification dashboard."

Every number below was produced by the executed notebook and is stored in `outputs/tables/all_model_metrics.csv` (254 measured values).

## Headline results

| Module | Result (held-out data) |
|---|---|
| Crop classification (330 test records, 22 crops) | Gaussian NB 99.1 %, **KNN 97.3 %**, Decision Tree 98.2 %, Random Forest 99.7 %, **Gradient Boosting 100 %**, XGBoost 99.1 % accuracy |
| Naive Bayes vs. KNN | NB better on CV, validation and test; exact McNemar p = 0.070 (not significant at 5 %) |
| Robustness (30 % Gaussian noise) | KNN −8 pts; Naive Bayes and tree-based models −24 to −39 pts. 30 % missing values: −26 to −41 pts for all models |
| Confidence flag (threshold 0.8, chosen on validation) | 93.3 % of test records un-flagged, all correct; top-3 accuracy 100 % |
| Yield regression (test years 2013–2014) | Random Forest MAE 1.051 t/ha, RMSE 4.02, R² 0.909; historical-median baseline MAE 1.097; state rainfall did not improve the model |
| Clustering | Agro-climatic: silhouette optimum k = 2 (isolates apple + grapes only); fine-grained k = 10 (post hoc) silhouette 0.349, NMI 0.75 with crop type. 626 districts → 3 broad cropping zones |

Important caveat: the Crop Recommendation data is a curated benchmark (exactly 100 rows per crop, no location or date), so the near-perfect classification scores do not demonstrate accuracy on real soil tests. See notebook §9.5 and §16.

## Folder structure

```
Smart_Agriculture_Project/
├── README.md                     this file
├── requirements.txt              exact package versions used
├── experiment_config.json        sources, hashes, splits, seeds, selection rules
├── notebook/
│   └── Smart_Agriculture_Crop_Classification.ipynb   executed, outputs embedded
├── app/
│   └── dashboard.py              Streamlit crop classification dashboard (demo)
├── data/
│   ├── raw/                      original files (never modified)
│   ├── processed/                cleaned copies written by the notebook
│   └── external_not_redistributed/   supplementary file, downloaded at run time (not shipped)
├── outputs/
│   ├── images/                   26 PNG figures + README describing each
│   ├── tables/                   result tables; all_model_metrics.csv = every measured metric
│   └── models/                   deployed classifier, NB, KNN, K-Means, yield model, dashboard metadata
├── presentation/
│   ├── Smart_Agriculture_Project_Presentation.pptx
│   ├── deck_data.json            numbers used on the slides (exported from outputs/tables)
│   ├── export_deck_data.py       regenerates deck_data.json
│   └── build_deck.js             regenerates the .pptx (pptxgenjs)
└── documentation/
    ├── DATA_SOURCES.md           provenance, licences, SHA-256, manual download steps
    ├── DATA_DICTIONARY.md        column definitions
    ├── PREPROCESSING_NOTES.md    every cleaning decision with row counts
    └── LICENSE_Harvestify_GPL-3.0.txt
```

## How to run

```bash
pip install -r requirements.txt
# 1. Re-execute the notebook (≈ 6–7 minutes on 2 CPU cores)
cd notebook
jupyter nbconvert --to notebook --execute --inplace Smart_Agriculture_Crop_Classification.ipynb
cd ..
# 2. Launch the dashboard demo
streamlit run app/dashboard.py
# 3. (optional) Rebuild the slides from the new results
python presentation/export_deck_data.py
npm install pptxgenjs react react-dom react-icons sharp && node presentation/build_deck.js
```

The notebook verifies the SHA-256 of each dataset, and downloads any missing file from its pinned GitHub URL. If Kaggle or data.gov.in copies are preferred, follow `documentation/DATA_SOURCES.md`.

## Dashboard demo

`app/dashboard.py` lets a user set N, P, K, temperature, humidity, pH and rainfall with sliders and shows:
- the recommended crop, its probability and the top-3 list, with a **low-confidence warning** below 0.8;
- Naive Bayes' and KNN's answers for the same input;
- a **local SHAP** chart of the features driving the recommendation;
- the nearest **agro-climatic cluster** and its profile;
- a **historical district yield estimate** only if the user picks a state, district and season where that crop has records (XGBoost regressor, used in the dashboard instead of the 158 MB Random Forest; test MAE 1.066 vs 1.051 t/ha);
- a permanent note on the data's geographic and temporal coverage.

## Decisions taken after the first run (recorded in `experiment_config.json`)

1. Both clusterings had their silhouette optimum at k = 2, which for the agro-climatic data only separates apple and grapes. A fine-grained solution (best silhouette for k ≥ 3) is therefore also reported and labelled post hoc everywhere.
2. The dashboard uses the XGBoost yield model because the selected Random Forest is 158 MB on disk. All reported results still name Random Forest as the selected model.

## Data sources and licences (summary)

| Dataset | Source | Shipped? |
|---|---|---|
| Crop Recommendation | Kaggle (A. Ingle); identical file from the author's GitHub repo *Harvestify* (GPL-3.0) | Yes |
| District-wise, season-wise crop production | data.gov.in (DES, MoA&FW), GODL-India; unmodified mirror in *Harvestify* | Yes |
| Crop yield in Indian states (rainfall only) | github.com/jainvandan7/crop-yield-ml (no licence file) | No — downloaded at run time |

## Author

[Author name] · [Roll number] · [Course] · [Institution]
