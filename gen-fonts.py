#!/usr/bin/env python3
import json
import subprocess
from pathlib import Path

root = Path(__file__).parent
fonts_dir = root / "fonts"
exts = {".ttf", ".otf", ".woff", ".woff2"}

# fontconfig weight -> CSS weight
TABLE = [(0, 100), (40, 200), (50, 300), (80, 400), (100, 500),
         (180, 600), (200, 700), (205, 800), (210, 900)]

def css_weight(fc_weight):
    return str(min(TABLE, key=lambda t: abs(t[0] - fc_weight))[1])

entries = []
for path in sorted(fonts_dir.iterdir()):
    if path.suffix.lower() not in exts:
        continue
    family, weight, style = path.stem, "400", "normal"
    try:
        out = subprocess.run(
            ["fc-scan", "--format", "%{family[0]}|%{weight}|%{slant}\n", str(path)],
            capture_output=True, text=True, check=True,
        ).stdout.strip().splitlines()[0]
        fam, w, slant = out.split("|")
        family = fam or family
        weight = css_weight(float(w))
        style = "italic" if float(slant) > 0 else "normal"
    except Exception as e:
        print("fc-scan failed for", path.name, "-", e, "(using file name)")
    entries.append({"family": family, "file": path.name, "weight": weight, "style": style})
    print(f"{path.name}  ->  {family} / {weight} / {style}")

(root / "fonts.js").write_text(
    "const BUNDLED_FONTS = " + json.dumps(entries, indent=2) + ";\n"
)
print(f"\nWrote fonts.js with {len(entries)} font files.")
