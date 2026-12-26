"""Turn sample_reviews.txt into a labeled CSV and the sample.js file that the app loads."""
import csv, json, random, collections
from datetime import date, timedelta
from pathlib import Path

HERE = Path(__file__).parent
APP = HERE.parent / "app"
APP.mkdir(exist_ok=True)

THEMES = {
    "CH": ("Checkout or payment fails", "App"), "UPI": ("UPI payment fails", "App"),
    "PR": ("Promo code rejected", "App"), "AD": ("Wrong address or map pin", "App"),
    "TR": ("Order tracking stuck", "App"), "CR": ("App crashes or freezes", "App"),
    "LT": ("Late delivery", "Service"), "MS": ("Missing or wrong items", "Service"),
    "CD": ("Cold or damaged food", "Service"), "CO": ("Courier behaviour", "Service"),
    "RF": ("Refund refused", "Policy"), "FE": ("Unexpected fees", "Policy"),
    "SU": ("Support hard to reach", "Policy"), "COD": ("Cash on delivery unavailable", "Policy"),
    "UN": ("Unsorted", ""), "OK": ("No problem", ""),
}
SEV = {"1": "1 Annoyance", "2": "2 Blocked task", "3": "3 Lost money or unusable app", "": ""}

rows = []
for line in (HERE / "sample_reviews.txt").read_text(encoding="utf-8").splitlines():
    if not line or line.startswith("#"):
        continue
    code, sev, stars, text, note = line.split("|")
    assert code in THEMES and sev in SEV and stars in "12345", line
    assert (sev == "") == (code in ("UN", "OK")), line
    rows.append([code, sev, int(stars), text, note])
assert len(rows) == 200, len(rows)
assert len({r[3] for r in rows}) == 200, "duplicate text"

first, extra = rows[:50], rows[50:]
random.Random(7).shuffle(extra)
start = date(2026, 10, 11)
out = []
for i, (code, sev, stars, text, note) in enumerate(extra):
    theme, cause = THEMES[code]
    d = start + timedelta(days=i * 45 // 150)
    out.append([d.isoformat(), stars, text, theme, cause, SEV[sev], note])

sample = [[None, r[2], r[3], THEMES[r[0]][0]] for r in first]
for i, s in enumerate(sample):
    s[0] = (date(2026, 11, 25) + timedelta(days=i * 30 // 50)).isoformat()
labeled = [[s[0], s[1], s[2], s[3], THEMES[r[0]][1], SEV[r[1]], r[4]] for s, r in zip(sample, first)] + out
labeled.sort(key=lambda r: r[0])
with open(HERE / "sample_reviews_labeled.csv", "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f)
    w.writerow(["Date", "Stars", "Review text", "Main theme", "Cause", "Severity", "Notes"])
    w.writerows(labeled)

sample = [[r[0], r[1], r[2], r[3], r[5][:1]] for r in labeled]
mixed = [
    "Khana thanda tha aur rider bhi late aaya", "Refund nahi mila, bahut bakwas service hai",
    "App bilkul nahi chal raha hai", "Bahut accha app hai, sab time pe milta hai",
    "Mera paisa kat gaya par order nahi aaya", "Delivery boy ka behaviour accha nahi tha",
]
sample += [["2026-11-0%d" % (i + 1), 5 if "accha app" in m else 2, m, "", ""] for i, m in enumerate(mixed)]
sample.sort(key=lambda r: r[0])
js = "// Synthetic sample reviews, written for this project. Columns: date, stars, text, theme label, severity label.\nwindow.SAMPLE_ROWS = [\n"
js += ",\n".join(json.dumps(s, ensure_ascii=False) for s in sample) + "\n];\n"
(APP / "sample.js").write_text(js, encoding="utf-8", newline="\n")

tot = collections.defaultdict(lambda: [0, 0])
for code, sev, *_ in rows:
    tot[THEMES[code][0]][0] += 1
    tot[THEMES[code][0]][1] += int(sev or 0)
for name, (n, s) in sorted(tot.items(), key=lambda kv: -kv[1][1]):
    print(f"{name:32} n={n:3} score={s/200:.3f}")
