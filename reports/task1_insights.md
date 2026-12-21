# Task 1: Fremont Bridge bike traffic, data quality and insights (Jan 2023 – Nov 2026)

> **Executive summary**
> 1. Fremont Bridge is a commuter bridge whose traffic is growing fast: Jan–Nov 2026 crossings are **+22% vs 2025** (+39% since 2023).
> 2. The calendar sets the shape (weekdays 1.6× weekends, July 2.7× December, Christmas −93%). Unmeasured weather drives the rest: a normal winter day typically misses its usual level by **25%**, against 5% in summer.
> 3. The data is 99.6% complete, but we found a **hidden 5.5-day outage reported as zeros** (13–18 Nov 2026). We filled 0.44% of hours with "what a normal day looks like at that weekday and hour".

## 1. Data overview

Hourly counts from the Seattle Fremont Bridge sidewalk counter: Total = West sidewalk + East sidewalk. Window analysed:
1 Jan 2023 00:00 → 30 Nov 2026 23:00 = **34,320 hours** (1,430 days). Source: Seattle Open Data, snapshot of 21 Dec 2026 (`data/fremont.csv`).

## 2. Data-quality issues found

| Check | Finding | Action |
|---|---|---|
| Duplicate timestamps (DST "fall back") | None. On fall-back Sundays the single 1 AM row is 1.6–4.8× a normal Sunday's 1 AM: the source already **sums** the repeated hour | Keep (summing is correct: both hours had real bikes) |
| Missing hours | 15 blank hours: 4 × DST "spring forward" (2 AM doesn't exist) + **11-hour outage on 18 Apr 2023** (00:00–10:00, longest gap) | Impute (below) |
| Total = East + West | Holds on every row (0 mismatches); no row has only Total missing | None needed |
| Suspicious zeros | **133 consecutive zero hours, 13 Nov 00:00 → 18 Nov 12:00 2026**, including 71 daytime hours, plus 2 half-working edge hours (2 and 28 bikes vs typical 42 and 135). All other zeros are short night-time runs (real) | Outage → treated as missing (135 h) |
| Outliers | Robust z-score vs the same weekday + hour over ±4 weeks (median/MAD, \|z\| > 3.5): **1,408 hours (4.1%)**. Holidays explain the most extreme days but only 17% of flagged hours. The rest look like weather | Flagged, **not removed**. Holidays become a model feature |

## 3. Missing-value treatment, and why

| Gap | Hours | Method | Why |
|---|---|---|---|
| ≤ 3 hours (DST) | 4 | Linear interpolation | Traffic changes smoothly over 1–3 hours. Keeps a regular 24-hour grid for hourly models |
| > 3 hours (outages) | 146 | **Median of the same weekday + same hour over the surrounding ±4 weeks** | A straight line across a day would erase the 8 AM / 5 PM commute peaks. Nearby weeks keep the daily shape, the weekday effect and the season |

* **Donor rules:** only real counts are used, never other imputed or outage hours. Holidays and holiday-adjacent days (e.g. Thanksgiving week) are excluded so the fill reflects a normal day. Near the end of the data only 1–2 later weeks exist, so the November fill leans on earlier weeks (3.9 before vs 1.4 after, on average).
* **Every filled hour is flagged** (`imputed`, `impute_method`). Days with ≥ 4 filled hours (7 days) are **excluded from forecast scoring**.
* **Effect on daily totals (checked):** filled outage weekdays average 3,194 bikes vs 3,095 on counted November weekdays (+3%, a small upward bias because the donor weeks were busier). Keeping the zeros instead would have understated November 2026 by 24% (61,840 vs 76,890).

![Imputation check](figures/00_imputation_check_oct_nov_2026.png)

## 4. Insights (finding → number → so what)

1. **Strong yearly cycle, new level in 2026.** The 28-day average swings ~3.3× from winter to summer, and the 2026 summer peak (5,033/day) was 16% above 2025's.
   → A forecast must model season *and* the recent level. ([chart](figures/01_daily_trend_seasonality.png))
2. **Growth is accelerating.** Jan–Nov crossings: +2.9% (2024), +10.3% (2025), **+22.0% (2026)**.
   → Older years understate today's level, so models should weight recent data. ([chart](figures/02_year_over_year.png))
3. **It is a commuter bridge.** Weekdays carry **1.6× weekend traffic** (Tue 3,540 vs Sun 1,937), with peaks at 8 AM (384/h) and 5 PM (436/h). Weekends have one midday hump (2 PM, 191/h).
   → Day of week is the strongest forecasting feature (weekly seasonality, m = 7).

   ![Commuter effect](figures/03_commuter_effect_weekday_hour.png)
4. **Summer vs winter.** July averages **2.7× December** (3,768 vs 1,408 bikes/day, 2023–2025).
   → Our 1–7 Dec forecast sits near the yearly low, where small absolute errors are large % errors. ([chart](figures/04_month_of_year.png))
5. **Directional flows.** The West sidewalk carries **63% of the 8 AM peak** but 55% at 5 PM.
   → The morning commute concentrates on one side, which matters for sidewalk capacity and maintenance windows. ([chart](figures/05_east_vs_west_by_hour.png))
6. **Holidays matter, but very unequally.** Christmas −93%, Thanksgiving −71%, Black Friday −42% vs a normal same weekday; Columbus Day −3%.
   → The forecast needs graded holiday flags (major/minor). A lag-7 baseline copies a −71% day into the week after Thanksgiving.

   ![Holiday dips](figures/06_holiday_dips.png)
7. **Weather is the big unknown.** Even after weekday, season and holidays, a normal day typically lands **15%** from its usual level: **25% in Dec–Jan vs 5% in Jul–Aug**. 18% of normal days fall more than 25% below it.
   → Without weather data even a perfect calendar model misses winter days by ~25%, so December forecast intervals must be wide.

   ![Weather variability](figures/07_weather_variability.png)

## 5. Limitations

* **No weather data:** insight 7 is an upper bound on the weather effect (it also contains events and noise), not a measurement.
* **Holidays:** each holiday appears only 3–5 times, so the dip estimates are rough.
* **Outages:** 0.44% of hours are estimates, and the 13–18 Nov 2026 fill sits right before the forecast period. Short outages that report plausible non-zero numbers would not be detected.

*Reproduce:* `notebooks/01_eda_and_cleaning.ipynb`. Every choice and its reason is in `decisions.md`.
