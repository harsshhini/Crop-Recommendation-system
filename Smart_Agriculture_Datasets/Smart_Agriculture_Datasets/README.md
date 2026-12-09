# Smart Agriculture — Datasets package

| Path | Contents |
|---|---|
| `data/raw/Crop_recommendation.csv` | Original Crop Recommendation dataset (2,200 × 8). Source: Kaggle (A. Ingle); copy from the author's GitHub repo Harvestify (GPL-3.0). SHA-256 808e1d84…d78c |
| `data/raw/district_wise_crop_production_1997_2015.csv` | Original data.gov.in district-wise, season-wise crop production statistics (246,091 × 7). GODL-India. SHA-256 2c4493e6…4059 |
| `data/processed/crop_recommendation_with_splits.csv` | Original rows + stratified train/validation/test split column |
| `data/processed/district_crop_yield_clean_1997_2014.csv` | Cleaned yield records (222,911 rows) with yield (t/ha), log features and chronological split |
| `data/processed/district_portfolio_clusters.csv` | District → crop-portfolio cluster |
| `documentation/DATA_SOURCES.md` | Source URLs, licences, attribution, hashes and **manual download procedure** (incl. the supplementary rainfall file, which is not redistributed because its repository has no licence) |
| `documentation/DATA_DICTIONARY.md` | Column definitions and units |
| `documentation/PREPROCESSING_NOTES.md` | Every cleaning step with row counts |
| `documentation/LICENSE_Harvestify_GPL-3.0.txt` | Licence of the repository the files were obtained from |
| `experiment_config.json` | Pinned download URLs, commits and SHA-256 hashes |

Attribution: "Source: Directorate of Economics and Statistics, Ministry of Agriculture & Farmers Welfare, Government of India, via data.gov.in" and "Ingle, A. (2020). Crop Recommendation Dataset. Kaggle."
