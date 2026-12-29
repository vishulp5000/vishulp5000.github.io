import json, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone

BIG = ("india","australia","england","south africa","new zealand","pakistan","sri lanka","bangladesh","afghanistan","west indies","ipl","bbl","wpl","psl","sa20","ilt20","icc")
def prio(t):
  l = t.lower()
  if "india" in l: return 0
  return 1 if any(k in l for k in BIG) else 2

xml = urllib.request.urlopen(urllib.request.Request("https://static.cricinfo.com/rss/livescores.xml", headers={"User-Agent":"Mozilla/5.0"}), timeout=12).read().decode("utf-8","ignore")
root = ET.fromstring(xml)
raw = []
for it in root.findall(".//item"):
  t = (it.findtext("title") or "").strip()
  l = (it.findtext("link") or "").strip()
  d = (it.findtext("description") or "").strip()
  if t: raw.append({"title": t, "status": d if d != t else "", "link": l, "scores": [], "potm": "", "topBat": "", "topBowl": "", "batting": [], "type": "LIVE"})

big = [m for m in raw if prio(m["title"]) < 2]
ms = sorted(big if big else raw, key=lambda m: prio(m["title"]))[:12]
json.dump({"updated": datetime.now(timezone.utc).isoformat(), "source": "rss", "matches": ms}, open("cricket.json", "w", encoding="utf-8"), ensure_ascii=False)
print("Saved clean cricket.json:", len(ms), "matches")
