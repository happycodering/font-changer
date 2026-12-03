const STYLE_ID = "custom-font-style";

function fontFormat(file) {
  const ext = file.split(".").pop().toLowerCase();
  return { ttf: "truetype", otf: "opentype", woff: "woff", woff2: "woff2" }[ext] || "truetype";
}

function buildCss(font) {
  const name = font.replace(/["\\]/g, "");
  const faces = BUNDLED_FONTS
    .filter((f) => f.family === font)
    .map((f) =>
      '@font-face { font-family: "' + name + '";' +
      ' src: url("' + browser.runtime.getURL("fonts/" + f.file) + '") format("' + fontFormat(f.file) + '");' +
      ' font-weight: ' + (f.weight || "normal") + ';' +
      ' font-style: ' + (f.style || "normal") + '; }'
    )
    .join("\n");
  return faces + '\n* { font-family: "' + name + '", sans-serif !important; }';
}

function applyFont(font, enabled) {
  let el = document.getElementById(STYLE_ID);
  if (!enabled || !font) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement("style");
    el.id = STYLE_ID;
    document.documentElement.appendChild(el);
  }
  el.textContent = buildCss(font);
}

function refresh() {
  browser.storage.local.get(["font", "enabled"]).then((s) => {
    applyFont(s.font || "", s.enabled !== false);
  });
}

refresh();
browser.storage.onChanged.addListener(refresh);
