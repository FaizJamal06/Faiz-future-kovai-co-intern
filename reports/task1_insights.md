# Task 1: Fremont Bridge traffic, data quality and insights (Jan 2023 – Nov 2026)

> **Executive summary**
> 1. A commuter bridge: weekdays carry 1.6× weekend traffic, July 2.7× December, and holidays cut traffic by up to 93% (Christmas).
> 2. Measured crossings rose **22% in Jan–Nov 2026**, but the counter changed during 2025. Part of that "growth" may be measurement, not riders.
> 3. The data is 99.6% complete. A hidden 5.5-day outage reported as zeros was filled from the 4 weeks before it. Unmeasured weather likely drives the 25% typical daily swings in winter.

## 1. Data and quality issues

Hourly counts, Total = West + East sidewalk, from 1 Jan 2023 00:00 to 30 Nov 2026 23:00 (34,320 hours). Seattle Open Data snapshot of 21 Dec 2026.

| Check | Finding | Action |
|---|---|---|
| Duplicate hours (DST fall back) | None. The single 1 AM row on fall-back Sundays is 1.6–4.8× normal, so the source already sums the repeated hour | Keep: summing is correct |
| Missing hours | 15: 4 × DST spring-forward (2 AM doesn't exist) + an **11-hour outage, 18 Apr 2023** | Impute (§2) |
| Total = East + West | Holds on every row | — |
| Suspicious zeros | **133 zero hours in a row, 13–18 Nov 2026** (71 in daytime) + 2 half-working edge hours. Other zeros are short night runs (real) | Outage → missing (135 h) |
| Outliers | Robust z-score vs same weekday + hour, ±4 weeks (median/MAD, \|z\| > 3.5): 1,408 hours (4.1%). Holidays explain the most extreme days; the rest look like weather | Flag, keep. Holidays become a model feature |
| **Counter changes** | The West share of Total fell from 63% to 29% **overnight on 1 Jul 2025**, with no jump in Total. Around Dec 2025, year-on-year growth stepped from +10% to +26% while night-time traffic (22:00–05:59) rose from 4.2% to 7.1% of the total. The dataset is titled "Bicycle **and Scooter** Counter", but its description mentions only bicycles | Split analysed before Jul 2025 only. 2026 growth reported with a caveat |

## 2. Missing values: how and why

| Gap | Hours | Method | Why |
|---|---|---|---|
| ≤ 3 h (DST) | 4 | Linear interpolation | Traffic changes smoothly over 1–3 hours |
| > 3 h (outages) | 146 | **Median of the same weekday + hour over the 4 weeks before the gap**, normal days only (holiday and holiday-adjacent days excluded) | A straight line would erase the commute peaks. Using only past weeks keeps the fill causal, so the forecast backtest never trains on future data |

* All 150 filled hours (0.44%) are flagged. The 7 days with ≥ 4 filled hours are **not scored** in the forecast backtest.
* **Effect on totals:**
  * The fill puts the outage weekdays at 3,439 bikes/day, **+11% vs counted November weekdays**, because the donor weeks (mid-Oct to mid-Nov) were busier. This is the price of a causal fill.
  * Keeping the zeros instead would have understated November by 21% (61,840 reported vs 78,290 filled).

![Imputation check](figures/00_imputation_check_oct_nov_2026.png)

## 3. Insights (finding → number → so what)

1. **Commuter bridge.** Weekdays carry **1.6× weekend traffic** (Tue 3,540 vs Sun 1,937 bikes/day), with peaks at 8 AM (384/h) and 5 PM (436/h); weekends have one 2 PM hump.
   → Day of week is the strongest forecasting feature.

   ![Commuter effect](figures/03_commuter_effect_weekday_hour.png)
2. **Seasonality.** July averages **2.7× December** (3,768 vs 1,408 bikes/day, monthly means over 2023–25). Traffic falls steadily from September.
   → 1–7 Dec sits near the yearly low, where small errors are large in %. ([chart](figures/04_month_of_year.png))
3. **Growth, with a caveat.** Jan–Nov crossings: +2.9% (2024), +10.3% (2025), **+22.2% (2026)**. The 2026 summer peak of the 28-day average was 16% above 2025's.
   → Recent data matters most, but the counter changes (§1) mean part of 2026's jump may be measurement. ([trend](figures/01_daily_trend_seasonality.png), [YoY](figures/02_year_over_year.png), [counter check](figures/10_measurement_check.png))
4. **Holidays cut traffic, but very unequally.** Christmas −93%, Thanksgiving −71%, Black Friday −42%, Columbus Day −3%, each vs a normal same weekday (medians over 3–5 years).
   → Graded holiday flags are needed. A lag-7 forecast copies Thanksgiving into the following week. ([chart](figures/06_holiday_dips.png))
5. **The West sidewalk is the main path** (before Jul 2025): 65% of weekday traffic, rising to **74% in the 5 PM peak**.
   → It matters most for capacity and maintenance. Direction can't be read from the sidewalks, and the split is not comparable after 1 Jul 2025. ([chart](figures/05_east_vs_west_by_hour.png))
6. **Day-to-day swings, likely weather.** After weekday, season and holidays are accounted for, a normal day still lands a typical **25% from its usual level in Dec–Jan vs 5% in Jul–Aug**.
   → Without weather data even a perfect calendar model misses winter days by ~25%. December forecast intervals must be wide. ([chart](figures/07_weather_variability.png))

## 4. Limitations

* **No weather data:** insight 6 is an upper bound (it also contains events and noise), not a weather measurement.
* **Counter changes:** we can see *when* the counter's behaviour changed, but not *why*. Scooters being counted is plausible but unconfirmed.
* **Few holiday examples:** 3–5 per holiday. Imputed values are estimates (0.44% of hours).

*Details (all tables, extra charts, decision log): `notebooks/01_eda_and_cleaning.ipynb`, `decisions.md`, README appendix.*
