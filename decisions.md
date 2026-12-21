# Decisions log

Each choice made in this project, why it was made, and what was considered instead.
Numbers refer to the analysis window 1 Jan 2023 00:00 → 30 Nov 2026 23:00 (34,320 hours).

---

## Data & loading

**D1. Use a committed snapshot of the raw CSV (`data/fremont.csv`, 5 MB).**
- *Why:* the city updates this dataset live (rows get appended and sometimes corrected). A fixed snapshot makes every
  number in the reports exactly reproducible. 5 MB is small enough for git.
- *Alternative:* gitignore the file and only give the download URL. Rejected: a later download could give different results.

**D2. Read counts with `thousands=","` and detect columns by keyword ("total", "west", "east").**
- *Why:* counts ≥ 1,000 are written as "1,234", which otherwise turns the column into text. The real column names are long
  ("Fremont Bridge Sidewalks, south of N 34th St Cyclist East Sidewalk"), so matching by keyword is robust to renames.

## Data quality

**D3. Duplicate timestamps (DST fall back): rule = sum them. In practice there are none.**
- *Finding:* 0 duplicate rows. The single 1 AM row on fall-back Sundays is 1.6–4.8× a normal Sunday's 1 AM,
  so the source already adds the two 1 AM hours together.
- *Why sum:* both hours had real bikes crossing. Keeping only one would drop about an hour of traffic.
- *Alternative:* keep the first or the mean. Rejected because it undercounts the day.

**D4. DST spring-forward hours (4 hours, 2 AM in March): fill by linear interpolation and flag as imputed.**
- *Why:* it keeps a regular 24-hour grid, which hourly models (lag 168 = same hour last week) need. The effect on the day's
  total is 2–23 bikes (0.3–2.0%).
- *Alternative:* fill with 0, since the hour doesn't exist. Rejected: it creates a fake zero hour that looks like an outage
  to every model and outlier check.

**D5. Total vs East + West: checked, 0 mismatches; rule = fill Total from E + W where only Total is missing (0 cases).**

**D6. A run of zero hours containing any daytime hour (07:00–19:00) is a counter outage, so it becomes missing.**
- *Finding:* exactly one such run: 13 Nov 2026 00:00 → 18 Nov 12:00 (133 hours, 71 in daytime).
  Every other zero run is 1–5 hours between midnight and 5 AM (or holiday nights), which is believable, so those stay as real zeros.
- *Why:* a bridge carrying ~3,000 bikes a day does not have a zero-bike weekday morning. Keeping the zeros would cut
  November 2026 by 24% (61,840 reported vs 76,890 after filling) and corrupt the lag-7/lag-14 inputs right before the forecast.

**D7. Partial hours at the edges of an outage are also treated as missing (rule: below 25% of the typical same weekday + hour).**
- *Finding:* 12 Nov 2026 23:00 (2 bikes vs typical 42) and 18 Nov 2026 13:00 (28 vs typical 135). The outage becomes 135 hours.
- *Why:* the counter was only half-working in those hours (dying, then restarting).

**D8. Outliers: robust z-score vs the same weekday + hour over ±4 weeks, cut-off |z| > 3.5; flag only, never remove.**
- *Why median/MAD:* the mean and standard deviation are dragged by the outliers we are looking for; the median and MAD are not.
  Comparing against the same weekday + hour in nearby weeks accounts for the daily, weekly and seasonal patterns.
- *Finding:* 1,408 hours (4.1%) flagged. Holidays explain the top days but only 17% of flagged hours. The rest look like weather
  (rainy summer days at about half the usual level, sunny late-winter days far above it).
- *Why keep:* they are real behaviour. Holidays become an explicit **holiday feature** in the forecast. Weather is unexplained
  because we have no weather data (a stated limitation).

## Missing-value treatment

**D9. Short gaps (≤ 3 hours) → linear interpolation.** Over 1–3 hours traffic changes smoothly. Used for the 4 DST hours.

**D10. Long gaps (> 3 hours) → median of the same weekday + same hour over the surrounding ±4 weeks.**
- *Why:* a straight line across a day would erase the 8 AM / 5 PM commute peaks. The same slot in nearby weeks keeps the
  daily shape, the weekday effect and the season. The median is robust to one odd week (e.g. a rainy one).
- *Donor rules (agreed addition):* donors must be (a) real counts, not missing, outage or imputed, and (b) normal days, not
  holiday or holiday-adjacent days, so the fill reflects a normal day.
- *End-of-data asymmetry (agreed):* for the Nov 2026 outage only 1–2 weeks exist after the gap (the data ends 30 Nov, and
  Thanksgiving week is excluded), so the fill uses on average 3.9 donor weeks before vs 1.4 after. Consequence: filled
  weekdays average 3,194 bikes vs 3,095 on counted November weekdays (about +3%), a small upward bias because late Oct and early Nov
  were busier. Accepted: it is small and well inside the normal day-to-day range (1,777–4,212).
- *Used for:* the Nov 2026 outage (135 h) and the 18 Apr 2023 outage (11 h). In total 150 of 34,320 hours (0.44%) are imputed.

**D11. Holiday list = US federal holidays (observed and actual date) + Black Friday, Thanksgiving Eve, Christmas Eve, New Year's Eve.**
- *Why the extras:* people stay home on these too. Wed 25 Nov 2026 (Thanksgiving Eve) counted 1,577 bikes vs ~3,800 on a
  normal Wednesday, and Black Friday 2026 counted 1,047 vs ~2,200.
- Which of these go into the forecast's holiday feature is decided in Step 4.

**D12. Do not scale the 18 Apr 2023 fill to match that day's low afternoon.**
- *Finding:* the filled morning equals a normal Tuesday morning, but the counted afternoon ran at ~55% of normal (likely rain),
  so the day ends up 29% below a normal Tuesday.
- *Why not scale:* weather can change within a day, and we have no weather data to justify a scaling factor. It is one day in 2023,
  outside the backtest period.

**D13. Impute only Total; leave West/East missing on imputed hours.**
- *Why:* Task 2 uses Total only. The East-vs-West insight uses counted hours only, so no invented split is needed.

**D14. A day with ≥ 4 imputed hours is flagged `imputed_day` (7 days: 18 Apr 2023, 13–18 Nov 2026).**
- *Use (agreed):* these days are left out of backtest error scores, otherwise we would be grading models against our own guesses.
  Spring-forward days (1 interpolated hour) are kept.

**D15. Processed files (`data/processed/`) are not committed.** They are regenerated by notebook 01, so the code is the source of truth.

## EDA (Step 3)

**D16. Seven insight charts. Day of week and hour of day share one figure (the "commuter effect").**
- *Why:* both answer the same question (is this a commuter bridge?), which keeps us within the 5–7 chart limit
  and leaves room for the weather/variability insight.

**D17. Year-over-year compares Jan–Nov of every year.**
- *Why:* 2026 only has data to 30 Nov. Comparing full 2025 with 11 months of 2026 would understate growth.

**D18. Month-of-year uses only complete years (2023–2025).**
- *Why:* 2026 has no December and is ~22% busier. Including it would inflate Jan–Nov relative to December.

**D19. Holiday effect = holiday total ÷ median of the same weekday over ±4 weeks (normal days only) − 1, median across years.**
- *Why:* comparing with the same weekday nearby removes the weekday and season effects. The median across years limits the
  influence of one rainy holiday.
- *Result:* the effects are very unequal (Christmas −93%, Thanksgiving −71%, Columbus Day −3%), so a single on/off holiday flag
  may be too blunt. Feature design is decided in Step 4.

**D20. Weather insight without weather data: measure how far each normal day lands from its typical same-weekday level.**
- *Assumption:* once weekday, season and holidays are accounted for, what remains is mostly weather (plus events and random noise).
  It is an upper bound on the weather effect, not a weather measurement.
- *Result:* typical miss 25% in Dec–Jan vs 5% in Jul–Aug. This implies wide forecast intervals for 1–7 Dec.

**D21. Hourly profiles exclude holidays and imputed hours. The East/West comparison uses counted hours only (see D13).**

## Forecast (Step 4)

**D22. Holiday flags split into major (median dip ≥ 30%, insight 6) and minor; plus a `tg_week` flag for the other Thanksgiving-week days.**
- *Why:* one on/off flag would treat Columbus Day (−3%) like Christmas (−93%). `tg_week` goes beyond the brief: the Monday/Tuesday before and the
  weekend after Thanksgiving also dip (Mon 23 / Tue 24 Nov 2026 were 13–30% low), and without the flag SARIMAX would carry those lows into December.
- *Caveat:* the major/minor split was measured on all data, including the 2026 backtest period, which is a slight look-ahead. Thanksgiving, Black Friday and
  Christmas would be "major" in any single year, so the effect is negligible.

**D23. Holiday-aware naive: if the lag-7 day is a holiday or in Thanksgiving week (Mon–Sun), step back another week (lag 14, 21, …).**

**D24. Gradient boosting uses holiday-adjusted lags (same skip rule) and a 28-day mean ending 7 days back that ignores holiday/Thanksgiving-week days.**
- *Why:* otherwise lag_7 for Thu 3 Dec would be Thanksgiving's 765. Every feature is ≥ 7 days old, so one model forecasts all 7 horizons
  directly without leakage.

**D25. ETS, SARIMAX and gradient boosting model log1p(counts).**
- *Why:* weekly and holiday effects are multiplicative (a % of traffic, not a fixed number of bikes), and the log keeps forecasts positive.
  The back-transformed forecast is roughly the median outcome, which is what MAE rewards.

**D26. ETS = level + additive weekly seasonality on the log scale, no trend, no holidays.** It is the simplest adaptive model. A 7-day trend would mostly chase noise.

**D27. SARIMAX order chosen by AIC on data before the first backtest window: (1,0,2)(0,1,1)7.** AIC uses training data only, so the choice does
not peek at the backtest. Seasonal differencing (D = 1) handles the weekly pattern and slow level changes such as 2026's growth.

**D28. Gradient-boosting hyperparameters fixed in advance (300 trees, learning rate 0.05, 15 leaves, ≥ 20 samples per leaf), not tuned.**
- *Why:* with only 8 windows, tuning on the backtest would overfit it.

**D29. Backtest scoring: errors pooled over scored days (each day counts once), imputed days excluded. MAE is the primary metric.**
Model selection = lowest MAE on the 8 main windows, cross-checked on the post-Thanksgiving windows.
- *Why MAE:* it is in bikes (easy to explain) and not dominated by one extreme day. RMSE and MAPE are reported alongside.

**D30. Supplementary backtest: the week after Thanksgiving (Tue–Mon) in 2023, 2024 and 2025 (beyond the brief).**
- *Why:* the 8 Oct–Nov windows never test the actual situation we forecast (the first week after Thanksgiving, in December). The lag-7 trap
  only bites there, and December days are much more volatile (insight 7).

**D31. Prediction intervals: empirical quantiles of log-scale backtest errors, pooled over horizons and all 11 windows (71 days).
Coverage is checked by leaving one window out (intervals built without that window's own errors).**
- *Why log scale:* it gives a % band, so a busy day gets a wider band in bikes than a quiet day.
- *Why include the December windows:* intervals built from Oct–Nov errors alone would cover only 48% (80% band) and 71% (95% band) of December days.

**D32. Final model = average of ETS and SARIMAX, chosen after seeing the backtest (agreed, stated openly in the report).**
- *Why:* the pre-agreed rule picked ETS (MAE 484), but the models disagreed on the December level and ETS ignores holidays. The average scores
  MAE 441 (−33% vs lag 7) on the 8 windows and 336 (−48%) on the post-Thanksgiving weeks, with bias of only +36 bikes/day.
- *Cost:* because it was selected after scoring, its backtest error is somewhat optimistic.
- *Scope:* it is weak in weeks that contain a holiday (Thanksgiving-week MAPE 62%, because ETS has no holiday input). For such weeks SARIMAX alone is better.

**D33. Final intervals use December errors only (21 days from the three post-Thanksgiving weeks); the all-days bands (71 days) are shown alongside (agreed).**
- *Why:* December days are more volatile. Leave-one-window-out coverage on December weeks: 71% / 86% with December bands vs 52% / 76% with Oct–Nov-only bands.
- *Cost:* 21 days is thin, so the 95% band is set by the most extreme one or two days, and the bands still under-cover (71% for a nominal 80%). The report says so.
