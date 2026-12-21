"""Small shared helpers for the Fremont Bridge notebooks.

Kept in one file so both notebooks use exactly the same loading, holiday and
"same weekday + same hour" logic.
"""
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from pandas.tseries.holiday import USFederalHolidayCalendar

# Chart colours (validated categorical slots 1-2 + neutral text inks).
COLORS = {
    "main": "#257de0",      # counted / actual data
    "accent": "#f47230",    # imputed / forecast highlight
    "muted": "#b5b5b5",     # context (e.g. weekends, history)
    "text": "#191919",
    "text2": "#666666",
}


def apply_style():
    """Quiet, uncluttered matplotlib defaults: no top/right spines, light y-grid."""
    plt.rcParams.update({
        "figure.dpi": 110,
        "savefig.dpi": 150,
        "savefig.bbox": "tight",
        "font.size": 10,
        "axes.titlesize": 12,
        "axes.titleweight": "bold",
        "axes.titlelocation": "left",
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.edgecolor": "#999999",
        "axes.labelcolor": COLORS["text2"],
        "xtick.color": COLORS["text2"],
        "ytick.color": COLORS["text2"],
        "axes.grid": True,
        "axes.grid.axis": "y",
        "grid.color": "#e6e6e6",
        "grid.linewidth": 0.8,
        "legend.frameon": False,
        "lines.linewidth": 2,
    })


def load_raw(path):
    """Read the city CSV and return columns date, total, west, east (sorted by date).

    The real column names are long ("Fremont Bridge Sidewalks, south of N 34th St
    Cyclist East Sidewalk"), so we detect them by keyword instead of hard-coding.
    Counts >= 1000 are written as "1,234", hence thousands=",".
    """
    df = pd.read_csv(Path(path), thousands=",")
    cols = {c.lower(): c for c in df.columns}

    def find(word):
        hits = [orig for low, orig in cols.items() if word in low]
        if len(hits) != 1:
            raise ValueError(f"Expected one column containing '{word}', found {hits}")
        return hits[0]

    mapping = {find("date"): "date", find("total"): "total",
               find("west"): "west", find("east"): "east"}
    df = df.rename(columns=mapping)[["date", "total", "west", "east"]]
    df["date"] = pd.to_datetime(df["date"], format="%m/%d/%Y %I:%M:%S %p")
    return df.sort_values("date").reset_index(drop=True), mapping


def holiday_table(start="2023-01-01", end="2027-12-31"):
    """US holidays relevant to commuting, as a DataFrame indexed by date with a 'name' column.

    Includes federal holidays (observed date AND the actual date when they differ,
    e.g. 4 July 2026 is a Saturday, observed Fri 3 July) plus the days around them
    where people also stay home: Black Friday, the Wednesday before Thanksgiving,
    Christmas Eve and New Year's Eve.
    """
    obs = USFederalHolidayCalendar().holidays(start, end, return_name=True)
    rows = dict(obs.items())
    for y in range(pd.Timestamp(start).year, pd.Timestamp(end).year + 1):
        fixed = [("01-01", "New Year's Day"), ("07-04", "Independence Day"),
                 ("11-11", "Veterans Day"), ("12-25", "Christmas Day"),
                 ("12-24", "Christmas Eve"), ("12-31", "New Year's Eve")]
        if y >= 2021:
            fixed.append(("06-19", "Juneteenth"))
        for md, name in fixed:
            rows.setdefault(pd.Timestamp(f"{y}-{md}"), name)
    for d, name in obs.items():
        if name == "Thanksgiving Day":
            rows.setdefault(d + pd.Timedelta(days=1), "Black Friday")
            rows.setdefault(d - pd.Timedelta(days=1), "Thanksgiving Eve")
    out = pd.DataFrame({"name": pd.Series(rows)}).sort_index()
    out.index.name = "date"
    return out.loc[start:end]


def find_runs(mask):
    """Group consecutive True values of a boolean Series (DatetimeIndex) into runs.

    Returns a DataFrame with start, end and hours for each run, longest first.
    """
    mask = mask.astype(bool)
    run_id = (mask != mask.shift()).cumsum()
    t = pd.Series(mask.index, index=mask.index)[mask]
    if t.empty:
        return pd.DataFrame(columns=["start", "end", "hours"])
    runs = t.groupby(run_id[mask]).agg(start="first", end="last", hours="size")
    return runs.sort_values(["hours", "start"], ascending=[False, True]).reset_index(drop=True)


def same_slot_rolling_median(s, weeks=4):
    """Median of the same weekday + same hour over the surrounding +-`weeks` weeks.

    `s` must be on a complete hourly grid, so inside each (weekday, hour) group the
    rows are exactly one week apart. NaNs are ignored. Includes the hour itself.
    """
    key = [s.index.dayofweek, s.index.hour]
    window = 2 * weeks + 1
    med = s.groupby(key, group_keys=False).apply(
        lambda g: g.rolling(window, center=True, min_periods=weeks + 1).median())
    return med.sort_index()


def robust_z(s, weeks=4):
    """Robust z-score vs the same weekday + hour in the surrounding +-`weeks` weeks.

    z = 0.6745 * (x - median) / MAD. 0.6745 rescales the MAD so z is comparable to
    an ordinary z-score for normal data; median/MAD are not dragged by the outliers
    we are trying to find (unlike mean/std).
    """
    med = same_slot_rolling_median(s, weeks)
    mad = same_slot_rolling_median((s - med).abs(), weeks)
    return 0.6745 * (s - med) / mad.replace(0, np.nan), med
