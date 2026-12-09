import json, re, sys, time, urllib.parse, urllib.request, pathlib

UA = {"User-Agent": "NaijaDecides/1.0 (civic info; contact via site) python-urllib"}
OUT = pathlib.Path("public/candidates")

# Name as it appears on INEC's list -> Wikipedia article title (verified manually, not guessed)
TITLES = {
    "tinubu":   "Bola Tinubu",
    "atiku":    "Atiku Abubakar",
    "obi":      "Peter Obi",
    "kwankwaso":"Rabiu Kwankwaso",
    "amaechi":  "Rotimi Amaechi",
    "shettima": "Kashim Shettima",
    "makinde":  "Seyi Makinde",
    "sowore":   "Omoyele Sowore",
    "duke":     "Donald Duke",
    "adebayo":  "Adewole Adebayo",
    "okereke":  "Chibuzo Okereke",
    "omoaje":   "Rufai Adekunle Omo-Aje",
    "onor":     "Sandy Onor",
}

def get(url):
    req = urllib.request.Request(url, headers=UA)
    return urllib.request.urlopen(req, timeout=30).read()

ALT = {
    "Chibuzo Okereke": ["Sunday Chibuzo Okereke", "Chibuzor Okereke"],
    "Rufai Adekunle Omo-Aje": ["Rufai Omo-Aje", "Adekunle Omo-Aje"],
    "Sandy Onor": ["Sandy Ojang Onor", "Sandy Onor (politician)"],
}

def summary(title):
    for t in [title] + ALT.get(title, []):
        try:
            return _summary(t)
        except Exception:
            continue
    raise RuntimeError("no Wikipedia article found")

def _summary(title):
    u = "https://en.wikipedia.org/api/rest_v1/page/summary/" + urllib.parse.quote(title.replace(" ", "_"))
    return json.loads(get(u))

def license_for(filename):
    q = ("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo"
         "&iiprop=extmetadata|url&titles=" + urllib.parse.quote("File:" + filename))
    d = json.loads(get(q))
    page = next(iter(d["query"]["pages"].values()))
    info = (page.get("imageinfo") or [{}])[0]
    meta = info.get("extmetadata", {})
    strip = lambda s: re.sub(r"<[^>]+>", "", s or "").strip()
    return {
        "license": strip(meta.get("LicenseShortName", {}).get("value")),
        "license_url": strip(meta.get("LicenseUrl", {}).get("value")),
        "author": strip(meta.get("Artist", {}).get("value"))[:120],
        "page": info.get("descriptionurl", ""),
    }

manifest = {}
for key, title in TITLES.items():
    try:
        s = summary(title)
        thumb = (s.get("originalimage") or s.get("thumbnail") or {}).get("source")
        if not thumb:
            manifest[key] = {"status": "no-photo", "title": title}
            print(f"{key:10} NO PHOTO on Wikipedia")
            continue
        fname = urllib.parse.unquote(thumb.split("/")[-1])
        fname = re.sub(r"^\d+px-", "", fname)
        # use a 640px rendition so files stay small
        small = (s.get("thumbnail") or {}).get("source", thumb)
        small = re.sub(r"/\d+px-", "/330px-", small)
        try:
            data = get(small)
        except Exception:
            data = get(thumb)
        ext = ".png" if small.lower().endswith(".png") else ".jpg"
        (OUT / f"{key}{ext}").write_bytes(data)
        lic = license_for(fname)
        manifest[key] = {"status": "ok", "file": f"{key}{ext}", "title": title,
                         "source": s.get("content_urls", {}).get("desktop", {}).get("page", ""),
                         "bytes": len(data), **lic}
        print(f"{key:10} OK  {len(data)//1024:>4} KB  {lic['license'] or 'LICENCE UNKNOWN'}")
    except Exception as e:
        manifest[key] = {"status": "error", "title": title, "error": str(e)[:120]}
        print(f"{key:10} ERROR {str(e)[:90]}")
    time.sleep(0.6)

(OUT / "manifest.json").write_text(json.dumps(manifest, indent=2))
print("\nsaved manifest.json")
