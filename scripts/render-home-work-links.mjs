import { readFile, writeFile } from "node:fs/promises";

const workIds = ["pagekeepsakes", "tallybud", "atc", "amex-web", "x-galaxy", "agentusecases", "blog"];
const startMarker = "        <!-- home-work-links:start -->";
const endMarker = "        <!-- home-work-links:end -->";
const pageFile = new URL("../index.html", import.meta.url);
const catalogFile = new URL("../apps.json", import.meta.url);
const htmlEntities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapeHtml = (text) => text.replace(/[&<>"]/g, (character) => htmlEntities[character]);

const [page, catalog] = await Promise.all([readFile(pageFile, "utf8"), readFile(catalogFile, "utf8")]);
const { apps } = JSON.parse(catalog);
const links = workIds.map((id) => {
  const app = apps.find((entry) => entry.id === id);
  const name = app?.name?.["zh-Hant"];
  if (!app?.listed || !name || !app.url || new URL(app.url).protocol !== "https:") {
    throw new Error(`Invalid featured work: ${id}`);
  }
  return `          <li><a href="${escapeHtml(app.url)}" target="_blank" rel="noopener">${escapeHtml(name)}</a></li>`;
});

const from = page.indexOf(startMarker);
const to = page.indexOf(endMarker);
if (from < 0 || to < from) throw new Error("Missing generated links markers in index.html");

const section = [startMarker, '        <ul class="works-links">', ...links, "        </ul>", ""].join("\n");
const updated = page.slice(0, from) + section + page.slice(to);
if (process.argv.includes("--check")) {
  if (updated !== page) throw new Error("Regenerate links with node scripts/render-home-work-links.mjs");
} else if (updated !== page) {
  await writeFile(pageFile, updated);
}
