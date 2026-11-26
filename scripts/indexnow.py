"""Tell IndexNow search engines (Bing, Naver, Yandex, Seznam) about the site's URLs.

Run after a deploy: python3 scripts/indexnow.py            (every URL in the live sitemap)
                    python3 scripts/indexnow.py /ko/rounds/2026-r34_seoul_e-land_digest ...
The key file site/public/f05a62902858a5642ac9a1c4e95da988.txt proves we own the host. No account needed.
"""
import json, re, sys, urllib.request

HOST = "seoulelanddigest.com"
KEY = "f05a62902858a5642ac9a1c4e95da988"

def live_sitemap():
    xml = urllib.request.urlopen(f"https://{HOST}/sitemap.xml", timeout=30).read().decode()
    return re.findall(r"<loc>([^<]+)</loc>", xml)

def main(args):
    urls = [f"https://{HOST}{a}" if a.startswith("/") else a for a in args] or live_sitemap()
    body = json.dumps({"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt", "urlList": urls[:10000]}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            print(f"IndexNow: {resp.status} for {len(urls)} URLs")
    except urllib.error.HTTPError as err:
        print(f"IndexNow: {err.code} {err.read().decode()[:300]}")
        sys.exit(1)

if __name__ == "__main__":
    main(sys.argv[1:])
