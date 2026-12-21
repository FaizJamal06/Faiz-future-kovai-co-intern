# Fremont Bridge bicycle counts: insights and 7-day forecast

**Interactive case study website:** [website-one-pied-27.vercel.app](https://website-one-pied-27.vercel.app/) ([source](website/)) · Kovai.co Data Science Intern task by Faiz Jamal. Hourly bicycle counts from the Seattle Fremont Bridge sidewalks counter,
analysed for 1 Jan 2023 → 30 Nov 2026.

| Deliverable | Where |
|---|---|
| **Task 1:** data quality (incl. a 2025 counter change), missing-value treatment, 7 insights with actions | [`reports/task1_insights.md`](reports/task1_insights.md) |
| **Task 2:** forecast of daily crossings for 1–7 Dec 2026 vs a seasonal naive baseline | [`reports/task2_forecast.md`](reports/task2_forecast.md) |
| Forecast table (with 80%/95% intervals) | [`reports/forecast_1_7_dec_2026.csv`](reports/forecast_1_7_dec_2026.csv) |
| Stretch: hourly forecast (168 hours) | [`reports/stretch_hourly.md`](reports/stretch_hourly.md) · [`reports/forecast_hourly_1_7_dec_2026.csv`](reports/forecast_hourly_1_7_dec_2026.csv) |
| Every cleaning/modelling decision and why | [`decisions.md`](decisions.md) |

**Headline:** 12,528 crossings forecast for 1–7 Dec 2026 (1,790/day). In an 8-week rolling backtest ETS beats the lag-7 baseline
by 27% (MAE 498 vs 685 bikes/day), and the final ETS + SARIMAX average (chosen after seeing the backtest) by 35%. The baseline fails in this
week because it copies Thanksgiving.

## Repository layout

```
data/fremont.csv                      raw snapshot downloaded 21 Dec 2026 (committed for reproducibility)
data/processed/                       cleaned hourly/daily data + backtest forecasts (generated, not committed)
notebooks/01_eda_and_cleaning.ipynb   data quality, imputation, EDA charts (Task 1)
notebooks/02_forecast.ipynb           5 models + ensemble, rolling-origin backtest, intervals, final forecast (Task 2)
notebooks/03_hourly_forecast.ipynb    stretch: hourly baselines + gradient boosting, backtest, intervals by hour
src/fremont.py                        shared helpers: loading, holiday calendar, same-weekday/hour statistics
reports/                              the two task reports + stretch_hourly.md, forecast CSVs, figures/
decisions.md                          decision log (D1–D41)
```

## How to reproduce

Requires Python 3.12 (tested on Windows). From the repository root:

```bash
pip install -r requirements.txt
python -m nbconvert --to notebook --execute --inplace notebooks/01_eda_and_cleaning.ipynb                                   # ~1 min
python -m nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=1200 notebooks/02_forecast.ipynb   # ~5 min
python -m nbconvert --to notebook --execute --inplace --ExecutePreprocessor.timeout=1200 notebooks/03_hourly_forecast.ipynb   # ~80 s
```

* Run the notebooks **in order**: 01 writes `data/processed/` (cleaned data), which 02 reads; 03 reads both 01's data and 02's backtest.
* The notebooks regenerate every figure in `reports/figures/`. Notebook 02 also rewrites `reports/forecast_1_7_dec_2026.csv`; notebook 03 rewrites `reports/forecast_hourly_1_7_dec_2026.csv`.
* Results are deterministic: a full re-run from an empty `data/processed/` reproduces the forecast table exactly.
* You can also open the notebooks in Jupyter and choose *Run All*.
* If `jupyter`/`nbconvert` on your PATH belongs to a different Python than the one you installed the requirements into, call it as `python -m nbconvert` (as above).

## Data source

Seattle Open Data, "Fremont Bridge - Combined Bicycle and Scooter Counter" (65db-xm6k):
<https://cos-data.seattle.gov/api/views/65db-xm6k/rows.csv?accessType=DOWNLOAD>.
To use a fresh download instead of the snapshot, save it as `data/fremont.csv`. Results may differ slightly, because the city updates the data.

## Appendix: details moved out of the reports

All numbers come from `notebooks/02_forecast.ipynb` (backtest) and `notebooks/01_eda_and_cleaning.ipynb` (data).

**A1. Full backtest metrics.** Scored days pooled; bias = mean(forecast − actual), in bikes/day.

| Model | 8 windows: MAE / RMSE / MAPE / bias | Week after Thanksgiving 2023–25: MAE / RMSE / MAPE / bias |
|---|---|---|
| Seasonal naive (lag 7) | 685 / 957 / 34.0% / +391 | 648 / 782 / 43.2% / −276 |
| Holiday-aware naive | 704 / 980 / 35.0% / +415 | 504 / 628 / 38.8% / +387 |
| ETS (log) | 498 / 721 / 27.5% / +361 | 326 / 380 / 24.1% / −21 |
| SARIMAX + Fourier + holidays | 498 / 597 / 17.8% / −248 | 355 / 421 / 24.3% / −94 |
| Gradient boosting | 520 / 617 / 19.0% / −205 | 468 / 601 / 29.2% / −129 |
| Ensemble (ETS + SARIMAX) | 443 / 562 / 21.0% / +56 | 336 / 396 / 23.8% / −58 |

* **Model choice.** On the 8 windows ETS and SARIMAX tie (MAE 497.5 vs 497.6), so the pre-agreed rule picks ETS. Their December levels differ (ETS 1,689/day, SARIMAX 1,890, gradient boosting 2,180), and ETS ignores holidays. **After seeing the backtest** we chose their average, so its score is somewhat optimistic.

**A2. Paired bootstrap of MAE differences** (10,000 resamples of scored days; 95% interval; negative = A better).

| A vs B | 8 windows (50 days) | Week after Thanksgiving (21 days) |
|---|---|---|
| Ensemble vs lag 7 | −243 [−388, −99] significant | −313 [−500, −127] significant |
| ETS vs lag 7 | −188 [−303, −77] significant | −323 [−513, −141] significant |
| SARIMAX vs lag 7 | −188 [−394, +17] not significant | −293 [−480, −103] significant |
| Ensemble vs ETS | −55 [−142, +24] not significant | +10 [−16, +36] not significant |

* **Significance** (paired bootstrap over scored days, 95% interval of the MAE difference):
  * The ensemble and ETS both beat lag 7 significantly, on both sets of windows (ETS −188 bikes/day [−303, −77] on the 8 windows).
  * SARIMAX beats lag 7 significantly only after Thanksgiving (8 windows: [−394, +17]). **The ensemble vs ETS is not significant** ([−142, +24] and [−16, +36]).
  * The day-level bootstrap ignores within-week correlation, so these intervals are if anything too narrow.
* **Bias:** lag 7 over-forecasts by 391 bikes/day on the 8 windows (+1,292 in Thanksgiving week, +245 elsewhere as autumn traffic falls) and under-forecasts by 276 after Thanksgiving. The ensemble's bias is +56.

**A3. Interval coverage** (leave one window out; target 80% / 95%) and the all-days bands not used in the report.

| Bands → tested on | 80% | 95% |
|---|---|---|
| All-days (71 days) → Oct–Nov windows | 80% | 96% |
| All-days → December weeks | 57% | 81% |
| **December (21 days) → December weeks (used)** | 71% | 86% |
| Oct–Nov only → December weeks | 52% | 71% |

"December" = the three weeks after Thanksgiving 2023–25 (21 days: 18 in December, 3 in late Nov 2023).
December bands: forecast × [0.75, 1.25] (80%), × [0.53, 1.47] (95%). All-days bands: × [0.69, 1.21] (80%), × [0.54, 1.30] (95%).

**A4. Counter changes** ([figure](reports/figures/10_measurement_check.png)):
- West share of Total fell from 63% to 29% on 1 Jul 2025 (Jul–Dec 2025 average; 42% in 2026), with no jump in Total.
- Night share (22:00–05:59) rose from 4.2% to 7.1% (break around 23 Oct 2025).
- YoY growth stepped from +10% to +26% (break around mid-Dec 2025).

**A5. Charts not embedded in the reports:**
- `01_daily_trend_seasonality`, `02_year_over_year`, `04_month_of_year`, `05_east_vs_west_by_hour`, `06_holiday_dips`, `07_weather_variability`, `08_backtest_comparison`, `10_measurement_check`
- all in [`reports/figures/`](reports/figures/)

**A6. Task 2 limitations and next steps** (moved from the report):
- **No weather data:** the largest error source (backtest days up to 49% below forecast). → Add rain and temperature.
- **Small evaluation:** 8 + 3 windows, post-hoc ensemble, 21-day bands, 3–5 holiday examples. → Backtest more Decembers.
- **Counter changes in 2025:** we forecast Total as the counter now measures; a further change would carry into it.
