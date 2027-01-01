const fs = require("node:fs");
const path = require("node:path");
const { Script } = require("node:vm");
const resume = require("../build/medo-fm/resume.js");

const read = (name, encoding = "utf8") =>
  fs.readFileSync(path.join(__dirname, name), encoding);

// Embed the assets so the preview also works when opened directly from Finder.
const inputs = {
  "// @include intro.js\n": read("intro.js"),
  "// @include player.js\n": read("player.js"),
  RESUMEDATA: JSON.stringify(resume).replaceAll("<", "\\u003c"),
  "base64,PLATE": "base64," + read("assets/radio.png", "base64"),
  "base64,RESUME": "base64," + read("../public/Ahmed_Alaa.pdf", "base64"),
  "base64,SIGNALWAV": "base64," + read("assets/tuning.wav", "base64"),
  "base64,SWITCHWAV": "base64," + read("assets/switch.wav", "base64"),
};

let html = read("template.html");
for (const [marker, content] of Object.entries(inputs)) {
  if (!html.includes(marker)) throw new Error("Missing template marker " + marker);
  html = html.replace(marker, () => content);
}

// Check syntax before overwriting the last working preview.
new Script(html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>")));
fs.writeFileSync(path.join(__dirname, "../public/medo-fm.html"), html);
