# Fremont Bridge bicycle counts: insights and 7-day forecast

Kovai.co Data Science Intern task. Hourly bicycle counts from the Seattle Fremont Bridge sidewalks counter,
analysed for 1 Jan 2023 → 30 Nov 2026.

| Deliverable | Where |
|---|---|
| **Task 1:** data quality, missing-value treatment, 7 insights | [`reports/task1_insights.md`](reports/task1_insights.md) |
| **Task 2:** forecast of daily crossings for 1–7 Dec 2026 vs a seasonal naive baseline | [`reports/task2_forecast.md`](reports/task2_forecast.md) |
| Forecast table (with 80%/95% intervals) | [`reports/forecast_1_7_dec_2026.csv`](reports/forecast_1_7_dec_2026.csv) |
| Every cleaning/modelling decision and why | [`decisions.md`](decisions.md) |

**Headline:** 12,512 crossings forecast for 1–7 Dec 2026 (1,787/day). An average of ETS and SARIMAX cuts daily error by 33% vs the
lag-7 baseline in an 8-week rolling backtest. The baseline fails in this week because it copies Thanksgiving.

## Repository layout

```
data/fremont.csv                      raw snapshot downloaded 21 Dec 2026 (committed for reproducibility)
data/processed/                       cleaned hourly/daily data + backtest forecasts (generated, not committed)
notebooks/01_eda_and_cleaning.ipynb   data quality, imputation, EDA charts (Task 1)
notebooks/02_forecast.ipynb           5 models + ensemble, rolling-origin backtest, intervals, final forecast (Task 2)
src/fremont.py                        shared helpers: loading, holiday calendar, same-weekday/hour statistics
reports/                              the two reports, forecast CSV, figures/
decisions.md                          decision log (D1–D33)
```

## How to reproduce

Requires Python 3.12 (tested on Windows). From the repository root:

```bash
pip install -r requirements.txt
python -m nbconvert --to notebook --execute --inplace notebooks/01_eda_and_cleaning.ipynb                                   # ~30 s
python -m nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=1200 notebooks/02_forecast.ipynb   # ~4 min
```

* Run the notebooks **in order**: 01 writes `data/processed/` (cleaned data), which 02 reads.
* Both notebooks regenerate every figure in `reports/figures/`. Notebook 02 also rewrites `reports/forecast_1_7_dec_2026.csv`.
* Results are deterministic: a full re-run from an empty `data/processed/` reproduces the forecast table exactly.
* You can also open the notebooks in Jupyter and choose *Run All*.
* If `jupyter`/`nbconvert` on your PATH belongs to a different Python than the one you installed the requirements into, call it as `python -m nbconvert` (as above).

## Data source

Seattle Open Data, "Fremont Bridge Bicycle Counter":
<https://cos-data.seattle.gov/api/views/65db-xm6k/rows.csv?accessType=DOWNLOAD>.
To use a fresh download instead of the snapshot, save it as `data/fremont.csv`. Results may differ slightly, because the city updates the data.
