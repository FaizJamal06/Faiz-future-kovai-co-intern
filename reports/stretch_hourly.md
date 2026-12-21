# Stretch: hourly forecast for 1–7 Dec 2026 (168 hours)

*Optional stretch from the brief: "repeat the 7-day forecast at hourly resolution and explain what changed in your approach." The daily forecast and its method are in [`task2_forecast.md`](task2_forecast.md).*

Same 8 backtest windows, Total only, outage hours not scored (1,209 of 1,344 hours). Model: gradient boosting on log counts with hour, weekday, hour-of-week, yearly Fourier terms, holiday flags and lags ≥ 168 h (holiday-adjusted), so all 168 hours are forecast directly with no leakage.

| Model | MAE (bikes/h) | WAPE | vs lag 168 | Thanksgiving week MAE | Daily MAE of hourly sums (49 fully scored days) |
|---|---|---|---|---|---|
| Lag 168 (same hour last week) | 35.8 | 28.1% | — | 59.1 | 699 |
| Holiday-aware lag 168/336 | 36.5 | 28.6% | +2% | 63.8 | 715 |
| **Gradient boosting (hourly)** | **25.4** | **20.0%** | **−29%** | **21.6** | 459 (daily ensemble: 436) |

**What changed vs the daily approach**
* **Two seasonalities:** a daily commute shape (24 h) inside a weekly cycle (168 h). The hour-of-week feature captures both at once.
* **ETS/SARIMA dropped:** a 168-step seasonal ARIMA/ETS is slow, unstable and holds only one season, so I used a feature model (gradient boosting) instead.
* **Noisier data:** a single hour swings with a shower or a group ride. WAPE is 20% for the hourly model vs 14.5% for the daily ensemble, and the hourly intervals (by hour of day) cover 76% / 90% against 80% / 95% targets.
* **Cleaning matters more:** the 135-hour outage and the 4 spring-forward hours would otherwise be learned as real zeros and gaps. They are excluded from training targets and scores, and lags skip holidays and Thanksgiving week.
* **MAPE is unusable:** at 3 AM the model misses by 6 bikes, which is 34% of a 19-bike hour. At 5 PM it misses by 58 bikes, only 24%. The data has 352 zero hours where MAPE is undefined. WAPE (Σ|error| / Σactual) weights hours by traffic instead.

**Consistency with the daily forecast.** The hourly forecasts sum to 13,376 for the week, **+6.8%** vs the daily ensemble (+16% to +26% Tue–Thu, −7% to −15% Sat–Mon). At daily level the daily ensemble stays more accurate (436 vs 459), so **12,528 remains the official forecast**. The hourly forecast is for the shape of the day (peak 373 bikes at 8 AM on Wed 2 Dec).

**How to use this:** put short closures in the lowest-traffic windows, midnight–6 AM (~18/h) or weekday 10 AM–3 PM (~80/h); avoid weekday 7–9 AM and 4–6 PM (~260/h at the peaks).

![Hourly forecast](figures/11_hourly_forecast_dec_2026.png)

*Reproduce: `notebooks/03_hourly_forecast.ipynb` after notebooks 01 and 02. Table: `reports/forecast_hourly_1_7_dec_2026.csv`. Decisions: D38–D41 in `decisions.md`.*
