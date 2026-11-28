const fs = require("node:fs");
const path = require("node:path");
const { Resvg } = require("@resvg/resvg-js");

const root = path.join(__dirname, "..");
function renderOg() {
  const svg = fs.readFileSync(path.join(root, "og", "preview.svg"));
  const png = new Resvg(svg, {
    font: {
      loadSystemFonts: false,
      fontFiles: [path.join(root, "og", "fonts", "IBMPlexMono-Medium.ttf")]
    }
  }).render();
  if (png.width !== 1200 || png.height !== 630) throw new Error("Expected a 1200x630 preview");
  return png.asPng();
}

if (require.main === module) {
  fs.writeFileSync(path.join(root, "og", "preview.png"), renderOg());
  console.log("Generated og/preview.png (1200x630) using the bundled font.");
}
module.exports = { renderOg };
