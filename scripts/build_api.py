#!/usr/bin/env python3
"""Generate a free static JSON/GeoJSON API site for GitHub Pages from bundled data."""

from __future__ import annotations

import json
import shutil
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "app" / "src" / "main" / "assets" / "web" / "data"
OUT_DIR = ROOT / "public-api"
API_V1_DIR = OUT_DIR / "api" / "v1"
MODULES_OUT_DIR = API_V1_DIR / "modules"


def build_api() -> None:
    manifest_path = DATA_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    if OUT_DIR.exists():
        shutil.rmtree(OUT_DIR)
    MODULES_OUT_DIR.mkdir(parents=True, exist_ok=True)

    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    api_modules = []

    for mod in manifest.get("modules", []):
        mod_id = mod["id"]
        mod_dir = DATA_DIR / mod_id
        data_files = []

        if mod_dir.is_dir():
            for file_path in sorted(mod_dir.rglob("*")):
                if file_path.is_file() and file_path.suffix.lower() in {".json", ".geojson"}:
                    rel_sub = file_path.relative_to(mod_dir).as_posix()
                    rel_target = f"api/v1/data/{mod_id}/{rel_sub}"
                    dest = OUT_DIR / rel_target
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(file_path, dest)
                    data_files.append(f"./{rel_target}")

        endpoint_rel = f"api/v1/modules/{mod_id}.json"
        module_payload = {
            "schema_version": manifest.get("schema_version", 1),
            "generated_at": generated_at,
            "id": mod_id,
            "name_hi": mod["name_hi"],
            "name_en": mod["name_en"],
            "status": mod.get("status", "pending"),
            "source": mod.get("source"),
            "last_verified": mod.get("last_verified"),
            "files": data_files,
            "records": [],
            "note": "No unverified or estimated geographical data is included.",
        }
        (MODULES_OUT_DIR / f"{mod_id}.json").write_text(
            json.dumps(module_payload, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

        api_modules.append(
            {
                **mod,
                "endpoint": f"./{endpoint_rel}",
                "files": data_files,
            }
        )

    api_manifest = {
        "name": "History Map Lab Free Public API",
        "version": "v1",
        "schema_version": manifest.get("schema_version", 1),
        "generated_at": generated_at,
        "auth_required": False,
        "rate_limit_note": "Hosted as static JSON/GeoJSON on GitHub Pages; free for educational & personal projects.",
        "note_hi": manifest.get("note_hi", ""),
        "modules": api_modules,
    }
    (API_V1_DIR / "manifest.json").write_text(
        json.dumps(api_manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    (OUT_DIR / ".nojekyll").write_text("", encoding="utf-8")
    (OUT_DIR / "index.html").write_text(render_docs_html(api_manifest), encoding="utf-8")
    print(f"OK: Generated static API in {OUT_DIR} ({len(api_modules)} modules)")


def render_docs_html(api_manifest: dict) -> str:
    rows = "\n".join(
        f"""        <tr>
          <td><strong>{m['name_hi']}</strong><br><small>{m['name_en']}</small></td>
          <td><code>{m['status']}</code></td>
          <td><a href="{m['endpoint']}"><code>{m['endpoint']}</code></a></td>
        </tr>"""
        for m in api_manifest["modules"]
    )
    return f"""<!DOCTYPE html>
<html lang="hi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>History Map Lab — Free Public API (v1)</title>
  <style>
    body {{ font-family: system-ui, -apple-system, sans-serif; margin: 0; background: #f6f8f8; color: #12201f; line-height: 1.6; }}
    header {{ background: #0f766e; color: #fff; padding: 20px 16px; }}
    header h1 {{ margin: 0 0 6px; font-size: 1.4rem; }}
    header p {{ margin: 0; opacity: 0.9; font-size: 0.95rem; }}
    main {{ max-width: 860px; margin: 0 auto; padding: 16px; }}
    .card {{ background: #fff; border: 1px solid #d5dfdf; border-radius: 10px; padding: 14px 16px; margin-bottom: 16px; }}
    pre {{ background: #0f1717; color: #e6eeee; padding: 12px; border-radius: 8px; overflow-x: auto; font-size: 0.85rem; }}
    table {{ width: 100%; border-collapse: collapse; font-size: 0.92rem; }}
    th, td {{ text-align: left; padding: 10px 8px; border-bottom: 1px solid #e2e8e8; vertical-align: top; }}
    code {{ background: #edf3f3; padding: 2px 5px; border-radius: 4px; font-size: 0.85em; }}
    a {{ color: #0f766e; }}
  </style>
</head>
<body>
  <header>
    <h1>History Map Lab — Free Public API (v1)</h1>
    <p>भारत के इतिहास और भूगोल के सत्यापित डेटा के लिए 100% फ्री, बिना API Key वाला Static JSON/GeoJSON API</p>
  </header>
  <main>
    <div class="card">
      <h2>कैसे उपयोग करें (No API Key, Free &amp; Open)</h2>
      <p>कोई भी छात्र या डेवलपर अपने प्रोजेक्ट (Web, Android, Python आदि) में नीचे दिए <code>GET</code> endpoints का मुफ्त उपयोग कर सकता है।</p>
      <p><strong>मुख्य Manifest:</strong> <a href="./api/v1/manifest.json"><code>./api/v1/manifest.json</code></a></p>
      <pre>fetch('https://ankitputra160-jpg.github.io/history-map-lab/api/v1/manifest.json')
  .then(res =&gt; res.json())
  .then(data =&gt; console.log(data.modules));</pre>
      <p><small>Generated at: {api_manifest['generated_at']} · Note: अभी डेटा मॉड्यूल <code>pending</code> हैं; जैसे-जैसे सत्यापित डेटा जुड़ेगा, ये endpoints अपने आप अपडेट होते रहेंगे।</small></p>
    </div>

    <div class="card">
      <h2>उपलब्ध Endpoints ({len(api_manifest['modules'])} मॉड्यूल)</h2>
      <table>
        <thead>
          <tr><th>मॉड्यूल</th><th>स्थिति</th><th>JSON Endpoint</th></tr>
        </thead>
        <tbody>
{rows}
        </tbody>
      </table>
    </div>
  </main>
</body>
</html>
"""


if __name__ == "__main__":
    build_api()
