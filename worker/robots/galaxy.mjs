import verified from "./profiles.json" with { type: "json" };
// Use the same public catalog as the gallery. Never crawl profiles or call X.
const catalog = "https://galaxy.0x6.ai/data/index/";

export async function profiles(get = fetch) {
  async function read(file) {
    const response = await get(catalog + file, { redirect: "manual", signal: AbortSignal.timeout(8000) });
    if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) {
      throw new Error("Unreadable catalog " + file + " (" + response.status + ")");
    }
    return response.json();
  }
  const meta = await read("manifest.json");
  if (meta.sample !== false || meta.version !== 1 || !Number.isSafeInteger(meta.pages) ||
      meta.pages < 1 || meta.pages > 40 || !Number.isSafeInteger(meta.page_size) ||
      meta.page_size <= 0 || !Number.isSafeInteger(meta.total) ||
      Math.ceil(meta.total / meta.page_size) !== meta.pages) throw new Error("Unexpected catalog");
  const seen = new Set(), paths = [];
  // Bound concurrent requests and reject an incomplete or mixed index.
  for (let start = 0; start < meta.pages; start += 4) {
    const group = await Promise.all(Array.from({ length: Math.min(4, meta.pages - start) },
      (_, i) => read("p-" + String(start + i + 1).padStart(4, "0") + ".json")));
    for (const rows of group) {
      if (!Array.isArray(rows) || rows.length !== Math.min(meta.page_size, meta.total - seen.size)) {
        throw new Error("Incomplete catalog");
      }
      for (const row of rows) {
        const handle = row.handle.toLowerCase();
        if (seen.has(handle)) throw new Error("Mixed catalog versions");
        seen.add(handle);
        if (!/^[a-z0-9_]{1,15}$/.test(handle) || row.lost !== false || row.sample !== false ||
            row.pending || !Number.isSafeInteger(row.posts) || row.posts < 3 ||
            !row.name?.trim() || Array.from(row.bio?.trim() || "").length < 8) continue;
        paths.push("/c/" + handle + "/");
      }
    }
  }
  if (seen.size !== meta.total || !paths.length) throw new Error("Incomplete profile set");
  return paths.sort();
}

export async function galaxySitemap(url, head, generate, headers, ctx) {
  const cacheKey = new Request(url.origin + "/sitemap.xml");
  const cache = globalThis.caches?.default;
  const cached = await cache?.match(cacheKey);
  let result = cached;
  if (!result) {
    try {
      result = new Response(generate(await profiles()), {
        headers: { ...headers, "cache-control": "public, max-age=900" },
      });
      if (cache && ctx) ctx.waitUntil(cache.put(cacheKey, result.clone()));
    } catch (error) {
      // A transient failure must not signal that every profile was removed.
      console.error("Profile sitemap unavailable", error.message);
      return new Response(head ? null : generate(verified), { headers: { ...headers, "cache-control": "public, max-age=120", "x-catalog": "verified-snapshot" } });
    }
  }
  return head ? new Response(null, { headers: result.headers }) : result;
}
