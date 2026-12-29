import json, os, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone

KEY = os.environ.get("CRIC_API_KEY", "").strip()
def get_json(url):
  req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
  return json.loads(urllib.request.urlopen(req, timeout=12).read().decode("utf-8", "ignore"))

def from_cricapi():
  res = get_json(f"https://api.cricapi.com/v1/currentMatches?apikey={KEY}&offset=0")
  if res.get("status") != "success": raise RuntimeError(res.get("reason", "API error"))
  raw = res.get("data", [])
  BIG = ("india","australia","england","south africa","new zealand","pakistan","sri lanka","bangladesh","afghanistan","west indies","ipl","bbl","wpl","psl","sa20","ilt20","icc","big bash","champions")
  def prio(m):
    nm = (m.get("name","") + " " + " ".join(m.get("teams") or [])).lower()
    if "india" in nm: return 0
    if any(k in nm for k in BIG): return 1
    return 2
  big_only = [m for m in raw if prio(m) < 2]
  raw = big_only if len(big_only) >= 5 else raw
  raw.sort(key=lambda m: (prio(m), 0 if m.get("matchStarted") and not m.get("matchEnded") else 1))
  matches = []
  for idx, m in enumerate(raw[:14]):
    sc_list = m.get("score") or []
    scores = [{"inning": s.get("inning",""), "r": s.get("r",0), "w": s.get("w",0), "o": s.get("o",0)} for s in sc_list]
    item = {
      "id": m.get("id",""), "title": m.get("name",""), "status": m.get("status",""),
      "venue": m.get("venue",""), "type": (m.get("matchType","") or "").upper(),
      "scores": scores, "potm": "", "topBat": "", "topBowl": "", "batting": [],
      "link": "https://www.espncricinfo.com/live-cricket-score"
    }
    if idx < 3 and m.get("matchStarted") and m.get("id"):
      try:
        sc = get_json(f"https://api.cricapi.com/v1/match_scorecard?apikey={KEY}&id={m['id']}").get("data", {})
        item["potm"] = sc.get("playerOfTheMatch") or ""
        bats, bowls = [], []
        for inn in (sc.get("scorecard") or []):
          for b in (inn.get("batting") or []):
            nm = (b.get("batsman") or {}).get("name","")
            if nm: bats.append({"n": nm, "r": b.get("r",0), "b": b.get("b",0), "s4": b.get("4s",0), "s6": b.get("6s",0)})
          for bw in (inn.get("bowling") or []):
            nm = (bw.get("bowler") or {}).get("name","")
            if nm: bowls.append({"n": nm, "w": bw.get("w",0), "r": bw.get("r",0), "o": bw.get("o",0)})
        if bats:
          tb = max(bats, key=lambda x: x["r"])
          item["topBat"] = f"{tb['n']} — {tb['r']} ({tb['b']})"
          item["batting"] = sorted(bats, key=lambda x: x["r"], reverse=True)[:6]
        if bowls:
          tw = max(bowls, key=lambda x: (x["w"], -x["r"]))
          item["topBowl"] = f"{tw['n']} — {tw['w']}/{tw['r']} ({tw['o']})"
      except Exception:
        pass
    matches.append(item)
  return matches

def from_rss():
  xml = urllib.request.urlopen(urllib.request.Request("https://static.cricinfo.com/rss/livescores.xml", headers={"User-Agent":"Mozilla/5.0"}), timeout=12).read().decode("utf-8","ignore")
  root = ET.fromstring(xml)
  return [{"title": (it.findtext("title") or "").strip(), "status": (it.findtext("description") or "").strip(), "venue":"", "type":"RSS", "scores":[], "potm":"", "topBat":"", "topBowl":"", "batting":[], "link": (it.findtext("link") or "").strip()} for it in root.findall(".//item")[:14] if it.findtext("title")]

src = "cricapi"
try:
  if not KEY: raise RuntimeError("No key")
  ms = from_cricapi()
except Exception as e:
  print("Fallback to RSS:", e); src = "rss"; ms = from_rss()
json.dump({"updated": datetime.now(timezone.utc).isoformat(), "source": src, "matches": ms}, open("cricket.json", "w", encoding="utf-8"), ensure_ascii=False)
print("Saved cricket.json:", src, len(ms), "matches")
