# Task 2: Forecasting daily Fremont Bridge crossings, 1–7 Dec 2026

> **Executive summary**
> 1. Under the pre-agreed rule (lowest backtest MAE), **ETS beats the lag-7 baseline by 27%** (MAE 498 vs 685 bikes/day, 8-week rolling backtest; significant in a bootstrap).
> 2. Final forecast: **12,528 crossings (1,790/day)** from an ETS + SARIMAX average, **chosen after seeing the backtest** (−35% vs lag 7, but its edge over ETS alone is *not* significant). The 80% interval is about ±25% per day. Lag 7 says 10,772 because it copies Thanksgiving week.
> 3. Caveats: the forecast is roughly flat vs the same week of 2025 despite +12–22% recent growth, so it may be on the low side (§3); no weather data (December days swing ~25%); intervals from only 21 post-Thanksgiving days; part of 2026's level may be a counter change.

## 1. Approach

* **Data:** daily Total only, from the cleaned hourly data (Task 1). Horizon: Tue 1 → Mon 7 Dec 2026. Models are refitted on all data up to 30 Nov.
* **The trap:** Thanksgiving is Thu 26 Nov. "Same weekday last week" therefore predicts Thu 3 Dec = **765** and Fri 4 Dec = 1,047 (Black Friday), about half a normal December weekday.
* **Models** (all but the naives on log counts, since holiday and weekday effects are multiplicative):
  * **Lag 7** (required baseline) and a **holiday-aware naive** that skips back a week past holidays and Thanksgiving week.
  * **ETS (Holt-Winters):** adaptive level + weekly pattern, no holiday input.
  * **SARIMAX (1,0,2)(0,1,1)₇** + yearly Fourier terms + major/minor holiday and Thanksgiving-week flags (order by AIC on pre-backtest data).
  * **Gradient boosting:** weekday, Fourier, holiday flags, holiday-adjusted lags 7/14, lagged 28-day mean; all inputs ≥ 7 days old (direct forecast, no leakage). Not tuned.
  * **Ensemble:** mean of ETS and SARIMAX.

## 2. Backtest and results

* **Rolling origin:** 8 weekly windows (Tue–Mon, 6 Oct → 30 Nov 2026). Each model is refitted on all earlier data and forecasts 7 days.
* **Scoring:** metrics are **pooled across scored days** (each day counts once). The 6 imputed outage days are not scored, leaving 50 of 56 days.
  The outage fill uses only the 4 weeks *before* the gap, so no window trains on data from its own future.
* **Supplementary backtest:** the week after Thanksgiving in 2023–2025, the same situation as 1–7 Dec 2026.
* **Caveat:** the major/minor holiday split was estimated on 2023–2026 data, which overlaps the backtest (a mild look-ahead).

| Model | MAE, 8 windows (vs lag 7) | MAE, Thanksgiving week only | MAE, week after Thanksgiving 2023–25 (vs lag 7) |
|---|---|---|---|
| Seasonal naive (lag 7) | 685 | 1,315 | 648 |
| Holiday-aware naive | 704 (+3%) | 1,432 | 504 (−22%) |
| ETS | **498 (−27%)** | 1,139 | **326 (−50%)** |
| SARIMAX | 498 (−27%) | **331** | 355 (−45%) |
| Gradient boosting | 520 (−24%) | 363 | 468 (−28%) |
| **Ensemble (ETS + SARIMAX)** | **443 (−35%)** | 731 | 336 (−48%) |

*MAE in bikes/day. Full metrics (RMSE, MAPE, bias), bootstrap and per-window tables are in the README appendix and notebook 02.*

* **Model choice.** On the 8 windows ETS and SARIMAX tie (MAE 497.5 vs 497.6), so the pre-agreed rule picks ETS. Their December levels differ (ETS 1,689/day, SARIMAX 1,890, gradient boosting 2,180), and ETS ignores holidays. **After seeing the backtest** we chose their average, so its score is somewhat optimistic.
* **Significance** (paired bootstrap over scored days, 95% interval of the MAE difference):
  * The ensemble and ETS both beat lag 7 significantly, on both sets of windows (ETS −188 bikes/day [−303, −77] on the 8 windows).
  * SARIMAX beats lag 7 significantly only after Thanksgiving (8 windows: [−394, +17]). **The ensemble vs ETS is not significant** ([−142, +24] and [−16, +36]).
  * The day-level bootstrap ignores within-week correlation, so these intervals are if anything too narrow.
* **Bias:** lag 7 over-forecasts by 391 bikes/day on the 8 windows (+1,292 in Thanksgiving week, +245 elsewhere as autumn traffic falls) and under-forecasts by 276 after Thanksgiving. The ensemble's bias is +56.
* **Holiday weeks:** inside Thanksgiving week the models with holiday flags cut error by 72–75% (SARIMAX 331, gradient boosting 363). The holiday-aware naive is 9% *worse* than lag 7, ETS −13%, the ensemble −44%.
  → The ensemble suits 1–7 Dec only because it contains no holiday. **For holiday weeks, use SARIMAX.**

## 3. Final forecast: 1–7 Dec 2026

| Date | Forecast | 80% interval | 95% interval | Lag-7 baseline |
|---|---|---|---|---|
| Tue 1 Dec | 2,132 | 1,590 – 2,671 | 1,126 – 3,129 | 2,417 |
| Wed 2 Dec | 2,154 | 1,606 – 2,699 | 1,138 – 3,161 | 1,577 |
| Thu 3 Dec | 2,068 | 1,543 – 2,592 | 1,093 – 3,036 | **765** |
| Fri 4 Dec | 1,698 | 1,267 – 2,128 | 897 – 2,493 | **1,047** |
| Sat 5 Dec | 1,389 | 1,036 – 1,741 | 734 – 2,039 | 1,987 |
| Sun 6 Dec | 1,200 | 895 – 1,504 | 634 – 1,762 | 1,202 |
| Mon 7 Dec | 1,887 | 1,407 – 2,364 | 997 – 2,769 | 1,777 |
| **Week** | **12,528** | 9,344 – 15,699 (sum) | | 10,772 |

**How to use this**
* **Closures:** Sun 6 Dec (1,200, 80% upper 1,504) and Sat 5 Dec (1,389, upper 1,741) are the quietest days.
* **Thu 3 Dec is a normal weekday** (~2,070), not the 765 that lag 7 copies from Thanksgiving: plan it like Tue/Wed.
* **Capacity:** plan for the upper 80% bound (up to ~2,700/day Tue–Wed), not the point forecast.

The weekly shape (Tue–Thu ~2,120/day; Mon −11%, Fri −20%) mirrors the midweek hybrid-work pattern in Task 1 chart 03 (Mon −16%, Fri −22%).
**Is the forecast too low?** Possibly. The same weekdays last year (Tue 2 – Mon 8 Dec 2025) had 12,695 crossings, so our 12,528 is roughly flat (−1%). Recent growth is +12% (19–22 Nov vs the same weekdays in 2025) to +22% (Jan–Nov), which would mean 14,200–15,500. Likely causes: ETS has no holiday input, so Thanksgiving week and a weak Mon 30 Nov (1,777, 36% below a normal Monday) pulled its level down (ETS 1,689/day vs SARIMAX 1,890); and part of the measured growth may be the 2025 counter change, not riders. The growth scenario is inside the summed upper 80% bound (15,699). Summing daily bounds is not a true weekly interval: it assumes all seven days miss in the same direction.

![Forecast](figures/09_forecast_dec_2026.png)

## 4. Intervals: accuracy vs precision

**How they are built.** Empirical quantiles of the ensemble's log-scale backtest errors from the three **weeks after Thanksgiving** 2023–25 ("December bands": 18 December days + 3 late-November days in 2023): 80% = forecast × [0.75, 1.25], 95% = × [0.53, 1.47].
**The brief limits analysis to 2023–2026, so only 21 such days were available; the true uncertainty is likely larger.**

**Honest coverage test (leave one window out).** The December bands cover 71% / 86% of these days, against the 80% / 95% targets. Bands built from Oct–Nov errors would cover only 52% / 71%.

**Accuracy vs precision.** Accuracy is how close the point forecast lands (MAE); precision is how narrow the band is. A 0 – 10,000 band is always right but useless; bands from calm October errors look precise but miss half of December days. We report the narrowest bands that were close to honest in testing, and say they still under-cover.

## 5. Limitations and next steps

* **No weather data:** the largest error source; in the backtest single non-holiday days landed 42–49% below forecast (likely weather, unconfirmed). → Add rain and temperature.
* **Counter changes in 2025** (Task 1): we forecast Total *as the counter now measures*; a further change would carry into the forecast.
* **Small evaluation:** 8 + 3 windows, an ensemble chosen post hoc, December bands from 21 days. → Backtest more Decembers (data back to 2012 exists outside the brief's window).
* **Holidays:** only 3–5 examples each. → Switch models by week type: SARIMAX for holiday weeks, the ensemble otherwise.

*Stretch: hourly 168-hour forecast in [`stretch_hourly.md`](stretch_hourly.md). Reproduce: `notebooks/02_forecast.ipynb` after notebook 01. Table: `reports/forecast_1_7_dec_2026.csv`. Decisions: `decisions.md`.*
