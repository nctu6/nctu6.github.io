import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseHTML} from "linkedom";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const translations = JSON.parse(read("language.json"));
const {apps, services} = JSON.parse(read("apps.json"));
const platforms = apps.find(app => app.id === "amex-web").privacyPlatforms;
const mobile = platforms.find(p => p.services.includes("app-store"));
const web = platforms.find(p => p.services.includes("google-maps"));

for (const [page, path, fallback] of [
  ["privacy", "privacy.html", "zh-Hant"],
  ["external", "external-transmission.html", "ja"]
]) {
  test(path + " discloses Ask in all three languages and in static HTML", () => {
    const {document} = parseHTML(read(path));
    assert.equal(document.querySelectorAll("#amex-ask").length, 1);
    assert.ok(document.querySelector('a[href="#amex-ask"]'));
    const entries = document.querySelectorAll("#amex-ask [data-i18n], #amex-ask [data-i18n-html]");
    const keys = Array.from(entries, node => {
      const key = node.getAttribute("data-i18n-html") || node.getAttribute("data-i18n");
      assert.equal(node.innerHTML, translations[fallback][page][key], key);
      return key;
    });
    for (const lang of ["zh-Hant", "en", "ja"]) {
      const copy = translations[lang][page];
      const text = keys.map(k => {
        assert.ok(copy[k], lang + " " + k);
        return copy[k];
      }).join(" ");
      for (const term of ["1.5", "Apple Watch", "Google", "Cloudflare", "OpenAI", "store: false", "GPS", "30", "?lang=" + lang + "#amex-ask"]) {
        assert.ok(text.includes(term), lang + " " + term);
      }
      if (page === "privacy") {
        assert.match(text, /35/);
        assert.match(text, /apps\.apple\.com\/account\/subscriptions/);
        assert.match(mobile.data[lang].join(" "), /Ask/);
        assert.doesNotMatch(web.data[lang].join(" "), /OpenAI/);
      } else {
        assert.equal(document.querySelectorAll("#amex-ask dl.facts").length, 4);
        assert.match(copy.s1d, /OpenAI/);
      }
    }
  });
}
test("Ask processors are listed on the mobile app only", () => {
  for (const id of ["openai-api", "google-signin", "apple-signin", "app-store"]) {
    assert.ok(mobile.services.includes(id));
    assert.ok(services[id].privacy.startsWith("https://"));
    assert.ok(!web.services.includes(id));
  }
});
