#!/usr/bin/env python3
"""Data validation script for Find Your Startup (loads index.html in headless Chrome).
Checks duplicate IDs, normalized name/alias collisions, valid states & stages,
missing websites/sources, coordinate bounds, vague exactLocation wording, and
future lastChecked dates. Exits non-zero on hard integrity errors.
"""
import collections, datetime, html as hmod, json, os, re, subprocess, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
VALID_STATES = {"Tamil Nadu", "Karnataka", "Telangana", "Kerala", "Andhra Pradesh"}
VALID_STAGES = {
    "Public (Listed)", "Growth / Series F", "Series C", "Series B",
    "Acquired", "Series A", "Seed", "Bootstrapped", "Pre-Seed / Grant",
}
TODAY = datetime.date.today().isoformat()


class QuietHandler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def do_GET(self):
        if self.path.startswith("/api/auth"):
            b = b'{"ok":true,"authenticated":false}'
        elif self.path.startswith("/api/"):
            b = b'{"ok":true}'
        else:
            return super().do_GET()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def log_message(self, *a):
        pass


def norm(name):
    n = (name or "").lower()
    n = re.sub(r"\([^)]*\)", "", n)
    n = re.sub(r"\b(pvt|private|ltd|limited|technologies|technology|tech|india|labs|systems|solutions|robotics|ai|inc|corp)\b", "", n)
    return re.sub(r"[^a-z0-9]", "", n)


def dump_dataset():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    page = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    probe = """<script>
window.__valErrs=[]; window.addEventListener('error', e=>window.__valErrs.push(String(e.message||e)));
window.addEventListener('load', ()=>setTimeout(()=>{
  const pre=document.createElement('pre'); pre.id='__VAL__';
  pre.textContent=JSON.stringify({
    startups: window.TN_INITIAL_STARTUPS||[],
    govt: window.GOVT_FUNDING_MAP||{},
    errors: window.__valErrs
  });
  document.body.appendChild(pre);
}, 500));
</script>"""
    tmp = os.path.join(ROOT, "_validate_probe.html")
    open(tmp, "w", encoding="utf-8").write(page.replace("</head>", probe + "\n</head>", 1))
    try:
        res = subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", "--no-sandbox",
             "--virtual-time-budget=7000", "--dump-dom", f"http://127.0.0.1:{port}/_validate_probe.html"],
            capture_output=True, text=True, timeout=30,
        )
        m = re.search(r'<pre id="__VAL__">(.*?)</pre>', res.stdout, re.S)
        if not m:
            raise RuntimeError("Could not extract dataset from headless Chrome")
        return json.loads(hmod.unescape(m.group(1)))
    finally:
        srv.shutdown()
        if os.path.exists(tmp):
            os.remove(tmp)


def main():
    payload = dump_dataset()
    startups = payload["startups"]
    govt = payload["govt"]
    js_errors = payload["errors"]
    errors, warnings = [], []

    if js_errors:
        errors.append(f"JS runtime errors: {js_errors}")

    ids = collections.Counter(s.get("id") for s in startups)
    dupes = {k: v for k, v in ids.items() if v > 1}
    if dupes:
        errors.append(f"Duplicate IDs: {dupes}")

    by_norm = collections.defaultdict(list)
    for s in startups:
        by_norm[norm(s.get("name"))].append(s.get("id"))
        if s.get("state", "Tamil Nadu") not in VALID_STATES:
            errors.append(f"Invalid state on {s.get('id')}: {s.get('state')}")
        if s.get("stage") not in VALID_STAGES:
            errors.append(f"Invalid stage on {s.get('id')}: {s.get('stage')}")
        lat, lng = s.get("lat"), s.get("lng")
        if not (isinstance(lat, (int, float)) and 6 <= lat <= 22 and isinstance(lng, (int, float)) and 72 <= lng <= 86):
            errors.append(f"Coordinates out of South India bounds on {s.get('id')}: ({lat}, {lng})")
        if not str(s.get("website", "")).startswith("http"):
            errors.append(f"Missing/invalid website on {s.get('id')}")
        if not str(s.get("source", "")).strip():
            warnings.append(f"Missing source string on {s.get('id')}")
        lc = s.get("lastChecked")
        if lc and lc > TODAY:
            errors.append(f"Future lastChecked on {s.get('id')}: {lc}")
        if not lc:
            warnings.append(f"No lastChecked on {s.get('id')}")
        if s.get("exactLocation") is True:
            area = str(s.get("area", ""))
            if re.search(r"\b(corridor|ecosystem)\b", area, re.I):
                warnings.append(f"Vague exactLocation wording on {s.get('id')}: '{area}'")

    name_dupes = {k: v for k, v in by_norm.items() if len(v) > 1}
    if name_dupes:
        errors.append(f"Normalized name collisions: {name_dupes}")

    by_type = collections.Counter(s.get("entityType", "startup") for s in startups)
    by_state = collections.Counter(s.get("state", "Tamil Nadu") for s in startups)
    govt_active = sum(1 for s in startups if s.get("id") in govt)
    no_lc = sum(1 for s in startups if not s.get("lastChecked"))
    vague = [w for w in warnings if w.startswith("Vague exactLocation")]

    print(f"TOTAL: {len(startups)} ({by_type.get('startup',0)} startups, {by_type.get('company',0)} companies, {govt_active} govt-funded/PSU)")
    print(f"STATES: {dict(by_state)}")
    print(f"NO lastChecked: {no_lc} | VAGUE exactLocation warnings: {len(vague)}")
    for w in vague:
        print("  WARN:", w)
    if errors:
        print("VALIDATION FAILED:")
        for e in errors:
            print("  ERROR:", e)
        sys.exit(1)
    print("VALIDATION PASSED (0 errors).")


if __name__ == "__main__":
    main()
