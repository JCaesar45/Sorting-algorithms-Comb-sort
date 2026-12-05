import json
import sys
from collections import Counter
from pathlib import Path

DEFAULT = Path(__file__).resolve().parent.parent / "data" / "leads.jsonl"


def load(path):
    rows = []
    with path.open(encoding="utf-8") as fh:
        for raw in fh:
            raw = raw.strip()
            if not raw:
                continue
            try:
                rows.append(json.loads(raw))
            except json.JSONDecodeError:
                continue
    return rows


def main():
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT
    if not path.exists():
        print(f"No leads file at {path}")
        return 1
    rows = load(path)
    emails = {r.get("email", "").lower() for r in rows if r.get("email")}
    days = Counter(str(r.get("at", ""))[:10] for r in rows if r.get("at"))
    domains = Counter(e.rsplit("@", 1)[-1] for e in emails)
    print(f"Total signups : {len(rows)}")
    print(f"Unique emails : {len(emails)}")
    print("Top domains   :")
    for domain, n in domains.most_common(5):
        print(f"  {domain:<24}{n}")
    print("Signups by day:")
    for day, n in sorted(days.items()):
        print(f"  {day}  {'#' * n} {n}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
