# Task 1: Fremont Bridge traffic, data quality and insights (Jan 2023 – Nov 2026)

> **Executive summary**
> 1. A commuter bridge: weekdays carry 1.6× weekend traffic, July 2.7× December, and holidays cut traffic by up to 93% (Christmas).
> 2. Measured crossings rose **22% in Jan–Nov 2026**, but the counter changed during 2025. Part of that "growth" may be measurement, not riders.
> 3. The data is 99.6% complete. A hidden 5.5-day outage reported as zeros was filled from the 4 weeks before it. Unmeasured weather likely drives the 25% typical daily swings in winter.

## 1. Data and quality issues

Hourly counts, Total = West + East sidewalk, from 1 Jan 2023 00:00 to 30 Nov 2026 23:00 (34,320 hours). Seattle Open Data, "Fremont Bridge - Combined Bicycle and Scooter Counter" (65db-xm6k), snapshot of 21 Dec 2026.

| Check | Finding | Action |
|---|---|---|
| Duplicate hours (DST fall back) | None. The 1 AM row on fall-back Sundays is 1.6–4.8× normal: the source already sums the repeated hour | Keep |
| Missing hours | 15: 4 × DST spring-forward (2 AM doesn't exist) + an **11-hour outage, 18 Apr 2023** | Impute (§2) |
| Total = East + West | Holds on every row | — |
| Suspicious zeros | **133 zero hours in a row, 13–18 Nov 2026** (71 in daytime) + 2 half-working edge hours. Other zeros are short night runs (real) | Outage → missing (135 h) |
| Outliers | Robust z-score vs same weekday + hour (median/MAD, \|z\| > 3.5): 1,408 hours (4.1%); 17% fall on holidays, most of the rest look like weather (unconfirmed) | Flag, keep |
| **Counter changes** | West share of Total fell 63% → 29% **overnight on 1 Jul 2025** (Total unchanged; 29% is the Jul–Dec 2025 average, 42% in 2026). The night share (22:00–05:59) rose from 4.2% to 7.1% from ~23 Oct 2025, and YoY growth stepped from +10% to +26% around mid-Dec 2025. The dataset title says "Bicycle **and Scooter**" | West/East split used before Jul 2025 only; 2026 growth caveated |

**Action (counter owner):** alert when a daytime hour reads zero for more than 3 hours in a row (the Nov 2026 outage lasted 5.5 days), and publish a log of sensor changes and recalibrations.

## 2. Missing values: how and why

| Gap | Hours | Method | Why |
|---|---|---|---|
| ≤ 3 h (DST) | 4 | Linear interpolation | Traffic changes smoothly over 1–3 hours |
| > 3 h (outages) | 146 | **Median of the same weekday + hour over the 4 weeks before the gap**, normal days only (holiday and holiday-adjacent days excluded) | A straight line would erase the commute peaks. Using only past weeks keeps the fill causal, so the forecast backtest never trains on future data |

* All 150 filled hours (0.44%) are flagged; the 7 days with ≥ 4 filled hours are **not scored** in the forecast backtest.
* **Effect:** keeping the zeros would understate November by 21% (61,870 vs 78,290). The fill puts outage weekdays at 3,439/day, **+11% vs counted November weekdays**, because the earlier donor weeks were busier: the price of a causal fill.

![Imputation check](figures/00_imputation_check_oct_nov_2026.png)

## 3. Insights and actions for the city transport team

1. **Commuter bridge.** The average weekday carries **1.6× the average weekend day**, with peaks at 8 AM (384/h) and **5 PM (436/h, the biggest hour of the average weekday)**; weekends have one 2 PM hump. In Nov–Feb 8 AM is slightly bigger (278/h vs 271/h at 5 PM), and in Dec–Jan the evening peak falls **after dark** (general knowledge, not from the data).
   **Action:** keep weekday 7–9 AM and 4–6 PM free of works; prioritise lighting on the bridge and its approaches for the dark evening peak.

   ![Commuter effect](figures/03_commuter_effect_weekday_hour.png)
2. **Midweek is busiest.** Tue–Thu average **~3,500/day**; Mon (2,936) is 16% lower and Fri (2,732) 22% lower, consistent with hybrid work (office days midweek), though counts alone can't prove why.
   **Action:** schedule unavoidable weekday closures on Mondays or Fridays, not Tue–Thu.
3. **Seasonality.** July averages **2.7× December** (3,768 vs 1,408 bikes/day, 2023–25); traffic falls steadily from August. ([chart](figures/04_month_of_year.png))
   **Action:** do long works and full closures in Dec–Feb, when the fewest riders are affected.
4. **Growth, with a caveat.** Jan–Nov crossings: +2.9% (2024), +10.3% (2025), **+22.2% (2026)**, but part of 2026's jump may be the counter change (§1). ([trend](figures/01_daily_trend_seasonality.png), [YoY](figures/02_year_over_year.png), [counter check](figures/10_measurement_check.png))
   **Action:** confirm with the counter's maintainer what changed between Jul and Dec 2025 (e.g. scooters now counted) before quoting 2026 growth in funding cases.
5. **Holidays cut traffic, very unequally.** Christmas −93%, Thanksgiving −71%, Black Friday −42%, Columbus Day −3% (vs a normal same weekday, medians over 3–5 years). ([chart](figures/06_holiday_dips.png))
   **Action:** use Christmas Day and Thanksgiving for short closures; treat minor holidays like Columbus Day as normal weekdays.
6. **The West sidewalk is the main path** (before Jul 2025): 65% of weekday traffic, **74% in the 5 PM peak**. Not comparable after the 1 Jul 2025 change. ([chart](figures/05_east_vs_west_by_hour.png))
   **Action:** never close the West sidewalk at the evening peak; when one side must close, close the East.
7. **Day-to-day swings, likely weather.** After weekday, season and holidays, a normal day still lands a typical **25% from its usual level in Dec–Jan vs 5% in Jul–Aug**. ([chart](figures/07_weather_variability.png))
   **Action:** record rain and temperature alongside the counter, and plan winter staffing with the forecast's 80% band (forecast × 0.75 to × 1.25, e.g. 1,590–2,671 on Tue 1 Dec; Task 2), not the point forecast.

## 4. Limitations

* **No weather data:** insight 7 is an upper bound (it also contains events and noise), not a weather measurement.
* **Counter changes:** we see *when* the counter changed, not *why* (scooters: plausible, unconfirmed).
* **Few holiday examples:** 3–5 per holiday. Imputed values (0.44% of hours) are estimates.

*Details (all tables, extra charts, decision log): `notebooks/01_eda_and_cleaning.ipynb`, `decisions.md`, README appendix.*
