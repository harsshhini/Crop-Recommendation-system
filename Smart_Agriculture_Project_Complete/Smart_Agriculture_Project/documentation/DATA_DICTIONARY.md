# Data dictionary

## Crop_recommendation.csv (raw)

| Column | Type | Unit / values | Description |
|---|---|---|---|
| `N` | int | ratio, as published (commonly described as kg/ha) | Nitrogen content of the soil |
| `P` | int | ratio, as published | Phosphorus content of the soil |
| `K` | int | ratio, as published | Potassium content of the soil |
| `temperature` | float | °C | Temperature |
| `humidity` | float | % relative humidity | Relative humidity |
| `ph` | float | 0–14 | Soil pH |
| `rainfall` | float | mm | Rainfall |
| `label` | str | 22 crops | apple, banana, blackgram, chickpea, coconut, coffee, cotton, grapes, jute, kidneybeans, lentil, maize, mango, mothbeans, mungbean, muskmelon, orange, papaya, pigeonpeas, pomegranate, rice, watermelon |

The source page does not document the measurement procedure, time period or locations.

`crop_recommendation_with_splits.csv` adds `split` ∈ {train, validation, test}.

## district_wise_crop_production_1997_2015.csv (raw)

| Column | Type | Description |
|---|---|---|
| `State_Name` | str | State / union territory (33) |
| `District_Name` | str | District, upper case (646) |
| `Crop_Year` | int | Agricultural year, 1997–2015 (2015 partial) |
| `Season` | str | Kharif, Rabi, Whole Year, Summer, Winter, Autumn (raw values contain trailing spaces) |
| `Crop` | str | Crop name (124, includes aggregate rows such as "Total foodgrain") |
| `Area` | float | Hectares |
| `Production` | float | Tonnes (coconut: nuts; cotton, kapas, jute, mesta, sannhamp: bales); 3,730 missing |

## district_crop_yield_clean_1997_2014.csv (processed)

All raw columns (whitespace stripped) plus:

| Column | Description |
|---|---|
| `yield_t_per_ha` | Production / Area (t/ha) — **regression target** |
| `log_area` | log(1 + Area) — input feature |
| `log_yield` | log(1 + yield) — training scale of the target |
| `split` | train (1997–2010), validation (2011–2012), test (2013–2014) |
| `is_outlier` | False for all rows in this file (MAD-flagged rows are removed; see preprocessing notes) |

Engineered inside the notebook (not stored): `crop_district` = Crop + "|" + District, `crop_season` = Crop + "|" + Season.

## district_portfolio_clusters.csv (processed)

| Column | Description |
|---|---|
| `dkey` | "State \| District" |
| `cluster` | Fine-grained K-Means cluster of the district's crop-area portfolio (1997–2010) |
