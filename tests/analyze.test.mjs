import test from "node:test";
import assert from "node:assert/strict";
import { analyze, extract, writeDraft, coverUrl, page } from "../netlify/functions/analyze.mjs";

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
  assert.equal(site.title, "Transit | Home");
  assert.equal(site.description, "Compare train routes.");
  assert.equal(site.copy, "Route finder");
});
test("cover uses the public landing page and strips fragments", () => {
  assert.equal(
    coverUrl("https://example.org/app/#intro"),
    "https://image.thum.io/get/width/1440/crop/900/noanimate/wait/3/https://example.org/app/",
  );
  assert.throws(() => coverUrl("https://example.org/?secret=abc"));
  assert.throws(() => coverUrl("http://localhost"));
});
test("AI copy requires all fields and cannot replace manual data", async (t) => {
  const result = {
    title: "Transit",
    tagline: "Compare trains",
    description: "Compare routes by station.",
    challenge: "Show comparable departure times across stations.",
    features: ["Compare\ntrains", "Check arrivals"],
    tags: ["Transport"],
    stack: ["React"],
    role: "Invented",
    period: "Invented",
    image: "https://example.org/bogus",
    links: {},
  };
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      choices: [{ message: { content: JSON.stringify(result) } }],
    }),
  );
  const draft = await writeDraft({}, {});
  assert.deepEqual(Object.keys(draft).sort(), [
    "challenge",
    "description",
    "features",
    "stack",
    "tagline",
    "tags",
    "title",
  ]);
  assert.deepEqual(draft.features, ["Compare trains", "Check arrivals"]);
  for (const key of Object.keys(draft)) {
    const prev = result[key];
    result[key] = Array.isArray(prev) ? [] : " ";
    await assert.rejects(writeDraft({}, {}));
    result[key] = prev;
  }
});

test("3D drafts accept bounded shapes and reject unsupported geometry", async (t) => {
  const box = ["box", 0, 0, 0, 2, 1, 0.5, 0, 1];
  const model = { name: "Train", parts: [box] };
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ choices: [{ message: { content: JSON.stringify(model) } }] }),
  );
  assert.deepEqual(await writeDraft({}, {}, true), model);
  for (const invalid of [
    [],
    Array(21).fill(box),
    [["other", ...box.slice(1)]],
    [[...box.slice(0, 8), 7]],
  ]) {
    model.parts = invalid;
    await assert.rejects(writeDraft({}, {}, true));
  }
});

test("model generation uses project text and requires owner access", async (t) => {
  let owner = false;
  const visualOnly = { title: "Weather", description: "A rainfall map", tagline: "", tags: [] };
  const artwork = { name: "Cloud", parts: [["ball", 0, 0, 0, 1, 1, 1, 0, 0]] };
  const request = () =>
    new Request("https://example.org/analyze", {
      method: "POST",
      headers: { Authorization: "Bearer test" },
      body: JSON.stringify({ visualOnly }),
    });
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (url.includes("portfolio_owner")) return Response.json(owner ? [{ uid: "test" }] : []);
    assert.deepEqual(JSON.parse(JSON.parse(options.body).messages[1].content), visualOnly);
    return Response.json({ choices: [{ message: { content: JSON.stringify(artwork) } }] });
  });
  const env = { GROQ_API_KEY: "test" };
  assert.equal((await analyze(request(), env)).status, 403);
  owner = true;
  assert.deepEqual(await (await analyze(request(), env)).json(), { artwork });
});
