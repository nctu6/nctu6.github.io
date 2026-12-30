// A localized page has its own URL. The product keeps one ID across locales.
export const studio = "https://0x6.ai/#org";
export const products = new Map([
  ["sfr.0x6.ai", ["留白", "SoftwareApplication"]],
  ["blog.0x6.ai", ["AI 實作筆記", "Blog"]],
  ["keep.0x6.ai", ["讀跡", "SoftwareApplication"]],
  ["atc.0x6.ai", ["巷口有動靜", "SoftwareApplication"]],
  ["tallybud.0x6.ai", ["小帳苗", "SoftwareApplication"]],
  ["game.0x6.ai", ["白洞彼岸", "WebSite"]],
  ["galaxy.0x6.ai", ["白月光", "SoftwareApplication"]],
  ["shuhai.0x6.ai", ["書海城", "WebApplication"]],
  ["history.0x6.ai", ["紀年地圖", "WebApplication"]],
  ["connect6.0x6.ai", ["交大六號 六子棋", "VideoGame"]],
  ["agentusecases.0x6.ai", ["AI 辦公桌", "WebSite"]],
  ["taiwan-last-train.0x6.ai", ["台灣末班車地圖", "WebApplication"]],
  ["offer.cards", ["美運優惠", "SoftwareApplication"]],
  ["x.0x6.ai", ["X 動態新聞", "WebSite"]],
  ["newyear.gifts", ["新年祝福袋", "WebApplication"]],
  ["pixshort.mov", ["PixShort", "WebApplication"]],
  ["camai.cc", ["CAMai", "WebApplication"]],
]);

export function productId(host) {
  const type = products.get(host)?.[1];
  if (!type) throw Error("Unknown portfolio host: " + host);
  const fragment = {WebSite:"website", Blog:"blog", VideoGame:"game"}[type] || "app";
  return "https://" + host + "/#" + fragment;
}
