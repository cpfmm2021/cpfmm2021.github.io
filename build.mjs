// Writes the cards from addons.json into index.html, between the two comments.
// When an add-on is published, fill in its "url" and run: node build.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const at = file => new URL(file, import.meta.url);
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const addons = JSON.parse(readFileSync(at("addons.json"), "utf8"));
for (const { name, image } of addons) if (!existsSync(at(image))) throw new Error(`${name}: ${image} is missing`);

const card = ({ name, image, alt, text, url }, i) => `    <li class="card">
      <img src="${image}" alt="${esc(alt)}" width="800" height="600"${i > 2 ? ' loading="lazy"' : ""}>
      <div>
        <h3>${esc(name)}</h3>
        <p>${esc(text)}</p>${url ? `\n        <a href="${esc(url)}" aria-label="Open ${esc(name)} in Adobe Express">Open in Adobe Express</a>` : ""}
      </div>
    </li>`;
const published = addons.filter(a => a.url).length;
const note = published === 0 ? "In development. None of these is published yet." : published < addons.length ? "Add-ons without a link are still in development." : "";

const page = readFileSync(at("index.html"), "utf8");
const cards = `<!-- cards -->\n${note ? `  <p>${note}</p>\n` : ""}  <ul class="cards">\n${addons.map(card).join("\n")}\n  </ul>\n  <!-- /cards -->`;
writeFileSync(at("index.html"), page.replace(/<!-- cards -->[\s\S]*<!-- \/cards -->/, () => cards));
