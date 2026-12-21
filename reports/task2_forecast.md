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

* Model choice, significance tests and bias: see README appendix.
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

**How to use:** closures on Sat 5/Sun 6 Dec; treat Thu 3 Dec as a normal weekday (~2,070, not 765); plan capacity for the upper 80% band.

The weekly shape (Tue–Thu ~2,120/day; Mon −11%, Fri −20%) mirrors the midweek hybrid-work pattern in Task 1 chart 03 (Mon −16%, Fri −22%).
**Our forecast is likely on the low side:** it is flat at −1% vs the same weekdays last year (Tue 2 – Mon 8 Dec 2025: 12,695), while recent growth of +12% to +22% would mean up to 15,488 (12,695 × 1.22). Likely causes: Thanksgiving week and a weak Mon 30 Nov pulled the ETS level down (it has no holiday input), and part of the growth may be the 2025 counter change. For capacity, use the upper 80% band: its weekly sum (15,699) covers the growth scenario, though summed daily bounds are not a true weekly interval.

<img src="figures/09_forecast_dec_2026.png" alt="Forecast" width="55%">

## 4. Intervals: accuracy vs precision

The bands are empirical quantiles of the ensemble's log-scale errors in the three weeks after Thanksgiving 2023–25, only **21 days** (80% = forecast × [0.75, 1.25], 95% = × [0.53, 1.47]). Leaving one week out, they covered **71% / 86%** of days against the 80% / 95% targets, so the true uncertainty is larger. A 0–10,000 band is always right but useless; we give the narrowest band that tested close to honest.

**Limitations:** no weather data (largest error source), a small evaluation (8 + 3 windows, ensemble chosen post hoc), and 2025 counter changes. Details and next steps: README appendix.
