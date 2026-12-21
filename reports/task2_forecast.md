# Task 2: Forecasting daily Fremont Bridge crossings, 1–7 Dec 2026

> **Executive summary**
> 1. We forecast **12,512 crossings for Tue 1 – Mon 7 Dec 2026 (1,787/day)**, with an 80% interval of about −25%/+25% per day. The lag-7 baseline says 10,772 because it copies Thanksgiving week.
> 2. Averaging an ETS and a SARIMAX model cuts daily error by **33% vs the lag-7 baseline** in an 8-week rolling backtest (MAE 441 vs 658 bikes/day), and by 48% in the week after Thanksgiving in 2023–2025.
> 3. Main caveat: **no weather data.** December days swing ~25% for reasons the models cannot see, and our December intervals rest on only 21 backtest days.

## 1. Approach and the Thanksgiving trap

* **Data:** daily Total only, from the cleaned hourly data (Task 1). Models are refitted on all data up to 30 Nov 2026.
* **Horizon:** 7 days, Tue 1 → Mon 7 Dec 2026.
* **The trap:** Thanksgiving is Thu 26 Nov and Black Friday Fri 27 Nov. "Same weekday last week" therefore predicts Thu 3 Dec = **765** and Fri 4 Dec = 1,047, about half a normal December weekday. Every model except the baseline handles holidays explicitly.

## 2. Models tried, and why

ETS, SARIMAX and gradient boosting model log(counts): weekly and holiday effects are multiplicative (a holiday removes a % of traffic), and the log keeps forecasts positive.

| Model | What it uses | Why |
|---|---|---|
| Seasonal naive (lag 7) | Same weekday last week | **Required baseline** |
| Holiday-aware naive | Lag 7, stepping back another week if that day was a holiday or in Thanksgiving week | Isolates the value of fixing the trap alone |
| ETS (Holt-Winters) | Adaptive level + weekly pattern | Simplest adaptive model; follows the 2026 level (+22% vs 2025) |
| SARIMAX (1,0,2)(0,1,1)₇ | Weekly ARIMA + yearly Fourier terms + major/minor holiday and Thanksgiving-week flags | Explicit, interpretable holiday effects. Order chosen by AIC on pre-backtest data only |
| Gradient boosting | Day of week, Fourier terms, holiday flags, holiday-adjusted lags 7/14, 28-day mean lagged 7 days | Non-linear effects. All features ≥ 7 days old → direct 7-day forecast, no leakage. Not tuned |
| **Ensemble** | Mean of ETS and SARIMAX | Added after the backtest (see below) |

## 3. Backtest design and results

**Design.**
* **Rolling origin, 8 weekly windows** (Tue–Mon, 6 Oct → 30 Nov 2026). Each model is refitted on all earlier data and forecasts the next 7 days.
* **Imputed outage days (13–18 Nov) are not scored**: 50 of 56 days are scored.
* None of these windows tests our real situation, so we added a **supplementary backtest: the week after Thanksgiving in 2023–2025**.

| Model | MAE, 8 windows | vs lag 7 | MAPE | MAE, Thanksgiving week | MAE, week after Thanksgiving 2023–25 |
|---|---|---|---|---|---|
| Seasonal naive (lag 7) | 658 | — | 32.7% | 1,262 | 648 |
| Holiday-aware naive | 669 | +2% | 33.2% | 1,320 | 504 (−22%) |
| ETS | 484 | −26% | 26.5% | 1,117 | **325 (−50%)** |
| SARIMAX | 502 | −24% | **17.9%** | 326 | 355 (−45%) |
| Gradient boosting | 519 | −21% | 18.8% | **308** | 464 (−28%) |
| **Ensemble (ETS + SARIMAX)** | **441** | **−33%** | 20.7% | 717 | 336 (−48%) |

*MAE in bikes/day. Full metrics (RMSE, bias, per-window MAPE) are in the notebook; chart: [figures/08_backtest_comparison.png](figures/08_backtest_comparison.png).*

* **Bias** (mean forecast − actual): lag 7 over-forecasts by 363 bikes/day on the 8 windows. Mostly this is a normal week copied into Thanksgiving week (+1,240 there); the rest (+221) is busier weeks copied into a declining autumn. After Thanksgiving it flips to −276. The ensemble's bias is only +36.
* **MAE and MAPE disagree.** ETS has a low MAE but a high MAPE because it badly over-forecasts holidays, which are low-count days and so carry a large % error. SARIMAX has the best MAPE.

**Model choice, stated openly.**
* The pre-agreed rule (lowest MAE on the 8 windows) picked **ETS**.
* The models disagreed on the December level, though (ETS 1,690/day, SARIMAX 1,885, gradient boosting 2,135), and ETS ignores holidays.
* After seeing the backtest we therefore chose the **ETS + SARIMAX average**: best MAE on the 8 windows, as good as ETS in the week after Thanksgiving, nearly unbiased.
* **Because it was chosen after seeing the results, its backtest score is somewhat optimistic.**

**Holiday weeks.** In Thanksgiving week itself, the holiday-aware models cut error by ~75% (SARIMAX 326, gradient boosting 308 vs 1,262). ETS manages only −12% and the ensemble −43% (MAPE 62%).
→ The ensemble suits 1–7 Dec because that week has no holidays. **For a week containing a holiday, SARIMAX alone is the better choice.**

## 4. Final forecast: 1–7 Dec 2026

| Date | Forecast | 80% interval (Dec errors) | 95% interval (Dec errors) | 80% interval (all-days errors) | Lag-7 baseline |
|---|---|---|---|---|---|
| Tue 1 Dec | 2,129 | 1,588 – 2,668 | 1,124 – 3,125 | 1,491 – 2,602 | 2,417 |
| Wed 2 Dec | 2,157 | 1,609 – 2,703 | 1,139 – 3,166 | 1,510 – 2,636 | 1,577 |
| Thu 3 Dec | 2,071 | 1,544 – 2,595 | 1,093 – 3,039 | 1,449 – 2,530 | **765** |
| Fri 4 Dec | 1,695 | 1,265 – 2,125 | 895 – 2,489 | 1,187 – 2,072 | **1,047** |
| Sat 5 Dec | 1,387 | 1,034 – 1,738 | 732 – 2,035 | 971 – 1,695 | 1,987 |
| Sun 6 Dec | 1,194 | 891 – 1,497 | 631 – 1,753 | 836 – 1,460 | 1,202 |
| Mon 7 Dec | 1,879 | 1,402 – 2,355 | 992 – 2,759 | 1,316 – 2,297 | 1,777 |
| **Week** | **12,512** | | | | 10,772 |

![Forecast](figures/09_forecast_dec_2026.png)

## 5. Prediction intervals: accuracy vs precision

**How the intervals are built.** They are empirical: quantiles of the ensemble's backtest errors on the log scale, so each interval is a % band around the forecast.
* **December bands (used):** errors from the three post-Thanksgiving December weeks. 80% = forecast × [0.75, 1.25]; 95% = × [0.53, 1.47].
  **They rest on only 21 days**, so the 95% band is set by the one or two most extreme days.
* **All-days bands (comparison):** all 71 backtest days, mostly calmer Oct–Nov days. 80% = × [0.70, 1.22]; 95% = × [0.54, 1.30].

**Honest coverage test (leave one window out).** Each window is checked with bands built without its own errors:

| Bands → tested on | 80% target | 95% target |
|---|---|---|
| All-days → Oct–Nov windows | 80% | 98% |
| December → December weeks | 71% | 86% |
| Oct–Nov only → December weeks | 52% | 76% |

(All-days bands on December weeks: 67% / 86%.)

**Accuracy vs precision.** Accuracy is how close the point forecast lands (MAE). Precision is how narrow the interval is.
* A band of 0 – 10,000 bikes is always right but useless.
* Bands built from calm October errors look precise but miss about half of December days.
* We chose the December bands: the narrowest ones that were close to honest in testing. They still under-cover (71% for a nominal 80%), so the real uncertainty for 1–7 Dec is probably somewhat **larger** than shown.

## 6. Limitations and next steps

**Limitations**
* **No weather data:** the largest error source. One rainy or snowy day can land 40–50% below forecast.
* **Holidays:** only 3–4 past examples of each, and the ensemble is weak in holiday weeks.
* **Counter outages:** the 13–18 Nov values feeding the models are estimates. An outage during 1–7 Dec would corrupt the "actuals" themselves.
* **Small evaluation:** 8 + 3 windows. The ensemble was picked post hoc, and the December bands come from 21 days.
* **Level shift:** 2026 is +22% vs 2025. If growth slowed in December, all models would be too high.

**Next steps**
1. Add **weather** features (rain and temperature: observed for training, forecast for the horizon). This is the biggest expected gain.
2. Backtest every December since 2013 for sturdier December errors and intervals.
3. Switch models by week type: SARIMAX for holiday weeks, the ensemble otherwise.
4. Build an hourly model (lag 168, hour × weekday) for staffing and maintenance planning.

*Reproduce:* `notebooks/02_forecast.ipynb` (after notebook 01). Table: `reports/forecast_1_7_dec_2026.csv`. Decisions: `decisions.md` (D22–D33).
