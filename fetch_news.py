import html, json, re, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone

FEEDS = {
  "top": ["https://feeds.bbci.co.uk/hindi/rss.xml"],
  "india": [
    "https://www.bhaskar.com/rss-v1--category-1061.xml",
    "https://news.google.com/rss/headlines/section/topic/NATION?hl=hi&gl=IN&ceid=IN:hi",
  ],
  "tech": ["https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=hi&gl=IN&ceid=IN:hi"],
  "sports": ["https://news.google.com/rss/headlines/section/topic/SPORTS?hl=hi&gl=IN&ceid=IN:hi"],
  "biz": ["https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=hi&gl=IN&ceid=IN:hi"],
}
HDR = {"User-Agent": "Mozilla/5.0"}

def grab(url):
  xml = urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=10).read().decode("utf-8", "ignore")
  root = ET.fromstring(xml)
  out = []
  for it in root.findall(".//item")[:15]:
    t = (it.findtext("title") or "").strip()
    l = (it.findtext("link") or "").strip()
    d = (it.findtext("pubDate") or "").strip()
    raw = html.unescape((it.findtext("description") or "") + " " + ET.tostring(it, encoding="unicode"))
    m = re.search(r'(?:url|src)=["\'](https?://[^"\']+\.(?:jpg|jpeg|png|webp)[^"\']*)["\']', raw, re.I)
    if t and l:
      out.append({"title": t, "link": l, "pubDate": d, "img": m.group(1) if m else ""})
  return out

try:
  old = json.load(open("news.json", encoding="utf-8")).get("tabs", {})
except Exception:
  old = {}
data = {"updated": datetime.now(timezone.utc).isoformat(), "tabs": {}}
for k, urls in FEEDS.items():
  items = []
  for u in urls:
    try:
      items = grab(u)
      if items: break
    except Exception:
      pass
  data["tabs"][k] = items or old.get(k, [])
json.dump(data, open("news.json", "w", encoding="utf-8"), ensure_ascii=False)
print("Saved:", {k: len(v) for k, v in data["tabs"].items()})
