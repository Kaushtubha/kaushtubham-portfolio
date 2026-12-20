// Fails the build if any colour-field text pairing drops below WCAG AA (4.5:1).
// Keep these values in sync with app/globals.css.
const t = {
  paper: "#F3F5F9",
  surface: "#FFFFFF",
  ink: "#0A0F1F",
  ink2: "#4A5165",
  blue: "#2340FF",
  yellow: "#FFC31A",
  green: "#00B56A",
  pink: "#FF3D6E",
  white: "#FFFFFF",
};

const lum = (hex) => {
  const c = hex
    .replace("#", "")
    .match(/../g)
    .map((h) => parseInt(h, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

const pairs = [
  ["ink on paper", t.ink, t.paper],
  ["ink-2 on paper", t.ink2, t.paper],
  ["ink on surface", t.ink, t.surface],
  ["white on blue", t.white, t.blue],
  ["ink on yellow", t.ink, t.yellow],
  ["ink on green", t.ink, t.green],
  ["ink on pink", t.ink, t.pink],
  ["paper on ink (button)", t.paper, t.ink],
];

let fail = false;
for (const [name, fg, bg] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= 4.5;
  if (!ok) fail = true;
  console.log(`${ok ? "pass" : "FAIL"}  ${r.toFixed(2)}:1  ${name}`);
}
if (fail) {
  console.error("Contrast check failed: darken the field colour, do not lighten the text.");
  process.exit(1);
}
