"""Tell IndexNow search engines (Bing, Naver, Yandex, Seznam) about the site's URLs.

Run after a deploy: python3 scripts/indexnow.py            (every URL in the live sitemap)
                    python3 scripts/indexnow.py /ko/rounds/2026-r34_seoul_e-land_digest ...
                    python3 scripts/indexnow.py --files site/src/content/digests/2026-R34_Seoul_E-Land_Digest.md ...

--files maps changed content files to their live URLs through the sitemap, so it
must run after the deploy has finished. It waits (up to --wait seconds) until
every file has a URL in the live sitemap, then submits those URLs plus the three
home pages. The GitHub workflow .github/workflows/indexnow.yml runs it on every
push to main that touches site content.

The key file site/public/f05a62902858a5642ac9a1c4e95da988.txt proves we own the host. No account needed.
"""
import json, re, sys, time, unicodedata, urllib.error, urllib.request

HOST = "seoulelanddigest.com"
KEY = "f05a62902858a5642ac9a1c4e95da988"
HOME_PAGES = [f"https://{HOST}/", f"https://{HOST}/pt", f"https://{HOST}/ko"]


def live_sitemap():
    req = urllib.request.Request(
        f"https://{HOST}/sitemap.xml?t={int(time.time())}",
        headers={"Cache-Control": "no-cache", "User-Agent": "seoulelanddigest-indexnow"},
    )
    xml = urllib.request.urlopen(req, timeout=30).read().decode()
    return re.findall(r"<loc>([^<]+)</loc>", xml)


def slugify(name):
    name = re.sub(r"\.md$", "", name, flags=re.I)
    name = unicodedata.normalize("NFD", name)
    name = "".join(c for c in name if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9]+", "-", name).strip("-")


def url_for_file(path, sitemap):
    """Find the live URL for a content file: same language prefix, same slug."""
    parts = path.replace("\\", "/").split("/")
    if "content" not in parts or not path.endswith(".md"):
        return None
    collection = parts[parts.index("content") + 1]
    lang = "ko" if collection.endswith("-ko") else "pt" if collection.endswith("-pt") else "en"
    slug = slugify(parts[-1])
    for url in sitemap:
        route = url.split(HOST, 1)[-1]
        segments = [s for s in route.split("/") if s]
        if not segments:
            continue
        url_lang = segments[0] if segments[0] in ("ko", "pt") else "en"
        if url_lang == lang and slugify(segments[-1]) == slug:
            return url
    return None


def urls_for_files(files, wait):
    deadline = time.time() + wait
    while True:
        try:
            sitemap = live_sitemap()
        except Exception as err:  # deploy in progress or a network blip
            print(f"Sitemap not readable yet: {err}")
            sitemap = []
        found = {f: url_for_file(f, sitemap) for f in files}
        missing = [f for f, u in found.items() if not u]
        if not missing or time.time() >= deadline:
            for f in missing:
                print(f"No live URL for {f} (not a page, or not deployed yet); skipped")
            return [u for u in found.values() if u]
        print(f"Waiting for the deploy: {len(missing)} file(s) not in the sitemap yet")
        time.sleep(30)


def submit(urls):
    urls = list(dict.fromkeys(urls))[:10000]
    body = json.dumps({"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt", "urlList": urls}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            print(f"IndexNow: {resp.status} for {len(urls)} URLs")
            for url in urls:
                print(f"  {url}")
    except urllib.error.HTTPError as err:
        print(f"IndexNow: {err.code} {err.read().decode()[:300]}")
        sys.exit(1)


def main(args):
    if args and args[0] == "--files":
        wait = 600
        files = args[1:]
        if "--wait" in files:
            i = files.index("--wait")
            wait = int(files[i + 1])
            files = files[:i] + files[i + 2:]
        content = [f for f in files if "/content/" in f.replace("\\", "/") and f.endswith(".md")]
        if not content:
            print("No content pages changed; nothing to submit.")
            return
        submit(urls_for_files(content, wait) + HOME_PAGES)
        return
    submit([f"https://{HOST}{a}" if a.startswith("/") else a for a in args] or live_sitemap())


if __name__ == "__main__":
    main(sys.argv[1:])
