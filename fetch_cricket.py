import json, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone

URL = "https://static.cricinfo.com/rss/livescores.xml"
try:
  req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
  xml = urllib.request.urlopen(req, timeout=12).read().decode("utf-8", "ignore")
  root = ET.fromstring(xml)
  matches = []
  for it in root.findall(".//item")[:20]:
    t = (it.findtext("title") or "").strip()
    l = (it.findtext("link") or "").strip()
    d = (it.findtext("description") or "").strip()
    if t:
      matches.append({"title": t, "desc": d, "link": l})
  data = {"updated": datetime.now(timezone.utc).isoformat(), "matches": matches}
  json.dump(data, open("cricket.json", "w", encoding="utf-8"), ensure_ascii=False)
  print("Saved cricket.json:", len(matches), "matches")
except Exception as e:
  print("Cricket fetch err:", e)
