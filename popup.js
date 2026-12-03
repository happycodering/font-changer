const list = document.getElementById("list");
const custom = document.getElementById("custom");
const toggle = document.getElementById("enabled");
const current = document.getElementById("current");

function setCurrent(font) {
  current.textContent = font ? "Current: " + font : "No font set";
}

// Placeholder entry, so that picking the first real font still triggers a change
const placeholder = document.createElement("option");
placeholder.value = "";
placeholder.textContent = "Choose a bundled font...";
list.appendChild(placeholder);

const families = [...new Set(BUNDLED_FONTS.map((f) => f.family))];
families.forEach((fam) => {
  const opt = document.createElement("option");
  opt.value = fam;
  opt.textContent = fam;
  list.appendChild(opt);
});

browser.storage.local.get(["font", "enabled"]).then((s) => {
  toggle.checked = s.enabled !== false;
  setCurrent(s.font);
  if (s.font && families.includes(s.font)) list.value = s.font;
  else if (s.font) custom.value = s.font;
});

toggle.addEventListener("change", () => {
  browser.storage.local.set({ enabled: toggle.checked });
});

// Picking a bundled font applies it immediately
list.addEventListener("change", () => {
  const font = list.value;
  if (!font) return;
  custom.value = "";
  browser.storage.local.set({ font: font, enabled: true });
  toggle.checked = true;
  setCurrent(font);
});

// Apply is only for typed font names
function applyCustom() {
  const font = custom.value.trim();
  if (!font) return;
  list.value = "";
  browser.storage.local.set({ font: font, enabled: true });
  toggle.checked = true;
  setCurrent(font);
}

document.getElementById("save").addEventListener("click", applyCustom);
custom.addEventListener("keydown", (e) => {
  if (e.key === "Enter") applyCustom();
});
