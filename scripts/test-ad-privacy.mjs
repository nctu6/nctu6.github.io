import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseHTML} from "linkedom";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
test("seller disclosure works without loading ads or asking for advance consent", () => {
  assert.equal(read("ads.txt"), "google.com, pub-5586204601882441, DIRECT, f08c47fec0942fa0\n");
  const {document} = parseHTML(read("privacy.html"));
  assert.ok(document.getElementById("ad-privacy"));
  for (const path of ["index.html", "en/index.html", "ja/index.html", "privacy.html"]) {
    const html = read(path);
    assert.doesNotMatch(html, /adsbygoogle|googlesyndication\.com|doubleclick\.net|fundingchoicesmessages/i);
    if (path !== "privacy.html") {
      const link = parseHTML(html).document.querySelector('footer [data-i18n="navAdPrivacy"]');
      const lang = path.startsWith("en/") ? "?lang=en" : path.startsWith("ja/") ? "?lang=ja" : "";
      assert.equal(link.getAttribute("href"), "/privacy.html" + lang + "#ad-privacy");
    }
  }
  const translations = JSON.parse(read("language.json"));
  for (const lang of ["zh-Hant","en","ja"]) {
    const {privacy, common} = translations[lang];
    assert.ok(common.navAdPrivacy && privacy.adHeading && privacy.adUse && privacy.adChoice);
    assert.match(privacy.adStatus, /Google AdSense/);
    assert.match(privacy.adLinks, /adssettings\.google\.com/);
  }
});
