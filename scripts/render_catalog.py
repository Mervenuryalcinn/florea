"""Render catalogue images from the procedural 3D models.

Usage: start the app with NEXT_PUBLIC_RENDER_STUDIO=1, then
  npx tsx scripts/catalog-jobs.ts > /tmp/jobs.json
  python3 scripts/render_catalog.py /tmp/jobs.json public/catalog [filter]
Requires: pip install playwright pillow
"""
import base64, io, json, os, sys, time
from PIL import Image
from playwright.sync_api import sync_playwright

jobs = json.load(open(sys.argv[1]))
out_dir = sys.argv[2]
flt = sys.argv[3] if len(sys.argv) > 3 else ""
base = os.environ.get("RENDER_URL", "http://localhost:3000/render-studio")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"),
                          args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 800, "height": 1000}, device_scale_factor=1)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(base, wait_until="networkidle")
    pg.wait_for_function("typeof window.__show === 'function'", timeout=120000)
    for item in jobs:
        if flt and flt not in item["out"]:
            continue
        pg.evaluate("j => window.__show(j)", item["job"])
        pg.wait_for_function("(window.__frames||0) > 6", timeout=180000)
        time.sleep(0.2)
        data = pg.evaluate("document.querySelector('canvas').toDataURL('image/png')")
        img = Image.open(io.BytesIO(base64.b64decode(data.split(",")[1]))).convert("RGBA")
        bbox = img.getbbox()
        path = os.path.join(out_dir, item["out"])
        os.makedirs(os.path.dirname(path), exist_ok=True)
        img.save(path, "WEBP", quality=84, method=4)
        print(item["out"], bbox, flush=True)
    if errs:
        print("ERRORS:", errs[:5])
    b.close()
