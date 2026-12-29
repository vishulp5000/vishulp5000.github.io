import html, json, re, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timezone

FEEDS = {
  "top": "https://feeds.bbci.co.uk/hindi/rss.xml",
  "india": "https://www.bhaskar.com/rss-v1--category-1061.xml",
  "tech": "https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=hi&gl=IN&ceid=IN:hi",
  "sports": "https://news.google.com/rss/headlines/section/topic/SPORTS?hl=hi&gl=IN&ceid=IN:hi",
  "biz": "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=hi&gl=IN&ceid=IN:hi",
}
HDR = {"User-Agent": "Mozilla/5.0"}

def og_img(url):
  try:
    page = urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=4).read().decode("utf-8", "ignore")
    m = re.search(r'property=["\']og:image["\'][^>]*content=["\'](https?://[^"\']+)["\']', page, re.I) or \
        re.search(r'content=["\'](https?://[^"\']+)["\'][^>]*property=["\']og:image["\']', page, re.I)
    return html.unescape(m.group(1)) if m else ""
  except Exception:
    return ""

def grab(url):
  xml = urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=12).read().decode("utf-8", "ignore")
  root = ET.fromstring(xml)
  out = []
  for it in root.findall(".//item")[:12]:
    t = (it.findtext("title") or "").strip()
    l = (it.findtext("link") or "").strip()
    d = (it.findtext("pubDate") or "").strip()
    raw = html.unescape((it.findtext("description") or "") + " " + ET.tostring(it, encoding="unicode"))
    m = re.search(r'(?:url|src)=["\'](https?://[^"\']+\.(?:jpg|jpeg|png|webp)[^"\']*)["\']', raw, re.I)
    img = m.group(1) if m else ""
    if not img and l and "news.google.com" not in l:
      img = og_img(l)
    if t and l:
      out.append({"title": t, "link": l, "pubDate": d, "img": img})
  return out

data = {"updated": datetime.now(timezone.utc).isoformat(), "tabs": {}}
for k, u in FEEDS.items():
  try:
    data["tabs"][k] = grab(u)
  except Exception as e:
    print(k, "err:", e)
    data["tabs"][k] = []
json.dump(data, open("news.json", "w", encoding="utf-8"), ensure_ascii=False)
print("Saved:", {k: (len(v), sum(1 for x in v if x["img"])) for k, v in data["tabs"].items()})
