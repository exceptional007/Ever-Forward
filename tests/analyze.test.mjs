import test from "node:test";
import assert from "node:assert/strict";
import { analyze, extract, summarize, page } from "../netlify/functions/analyze.mjs";

test("only authenticated requests can start analysis", async () => {
  const req = new Request("https://example.org", { method: "POST" });
  assert.equal((await analyze(req, {})).status, 401);
});
test("reject local, credentialed, and insecure URLs before reading a page", async () => {
  for (const url of [
    "http://example.org",
    "https://127.0.0.1",
    "https://[::1]",
    "https://user@example.org",
    "https://localhost",
    "https://example.org:9999/",
    "https://example.org/?token=test",
  ]) {
    await assert.rejects(page(url), /public HTTPS/);
  }
});
test("combine page metadata and repository facts without script text", () => {
  const site = extract(
    '<title>Transit | Home</title><meta name="description" content="Compare train routes."><script>alert("ignored")</script><h1>Route finder</h1>',
  );
  const draft = summarize({
    site,
    repo: { name: "transit", description: "Compare arrival times." },
    readme: "- Search by station\nBuilt with React",
    languages: { TypeScript: 300 },
  });
  assert.equal(draft.title, "Transit");
  assert.equal(draft.description, "Compare train routes. Compare arrival times.");
  assert.deepEqual(draft.stack, ["TypeScript", "React"]);
  assert.deepEqual(draft.features, ["Search by station"]);
  assert.equal(site.copy, "Route finder");
});
