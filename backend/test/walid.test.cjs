const { test } = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { PGlite } = require("@electric-sql/pglite");
const express = require("express");
const router = require("../walid");
const workflow = (name) => require("../../n8n/walid/" + name + ".json");

test("Explication et confiance moteur", () => {
  const run = new Function(
    "$json",
    "$",
    workflow("explication").nodes[2].parameters.jsCode,
  );
  const source = () => ({
    item: { json: { analysis: { confidence: "faible" } } },
  });
  const text = "Le stock baisse. Le risque augmente.";
  assert.equal(run({ text }, source).json.text, text);
  assert.equal(run({ text }, source).json.confidence, "faible");
  for (const bad of ["Gain de 99 %. Achetez.", "Oui.", "A. B. C. D."])
    assert.notEqual(run({ text: bad }, source).json.text, bad);
});

test("Journal, suivi, équipe et accès API", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  for (const name of ["walid", "team"])
    await db.exec(
      readFileSync(join(__dirname, "../sql/" + name + ".sql"), "utf8"),
    );
  const record = (changes) =>
    db.query(workflow("journal").nodes[1].parameters.query, [
      JSON.stringify({
        id: "a",
        action: "Réduire l’attente, en caisse",
        metric: "attente",
        unit: "min",
        baseline: 10,
        target: 5,
        applied_at: "2026-01-01Z",
        due_at: "2026-01-08Z",
        status: "applied",
        confidence: "elevee",
        ...changes,
      }),
    ]);
  assert.equal((await record({ status: "postponed" })).rows.length, 0);
  assert.equal((await record({})).rows.length, 1);
  assert.equal((await record({})).rows.length, 0);
  await record({ id: "b", baseline: 0, target: 4 });
  await record({ id: "c", due_at: "2099-01-01Z" });
  await db.exec(
    "INSERT INTO walid.observations VALUES ('a','2026-01-02',9),('a','2026-01-09',4),('a','2026-01-10',7),('b','2026-01-10',2)",
  );
  for (let i = 0; i < 2; i++) {
    const { rows } = await db.query(
      workflow("impact").nodes[1].parameters.query,
    );
    const [a, b, c] = ["a", "b", "c"].map((id) =>
      rows.find((r) => r.id === id),
    );
    assert.equal(Number(a.delta), -6);
    assert.equal(a.reached, true);
    assert.equal(b.reached, false);
    assert.equal(b.percent_change, null);
    assert.equal(c.actual, null);
  }
  await db.exec(
    "INSERT INTO walid.team VALUES ('1','Test','2026-01-01',125,100)",
  );
  const app = express();
  app.use(
    express.json(),
    (req, res, next) => {
      req.user = { id: "1", role: req.headers.role };
      next();
    },
    router(db, async () => ({
      text: "Le stock baisse. Vérifiez la demande.",
      confidence: "moyenne",
    })),
  );
  const server = app.listen(0, "127.0.0.1");
  await require("events").once(server, "listening");
  t.after(() => server.close());
  const request = (path, question, role = "manager") =>
    fetch("http://127.0.0.1:" + server.address().port + path, {
      headers: { role, "Content-Type": "application/json" },
      method: question === undefined ? "GET" : "POST",
      body: question === undefined ? undefined : JSON.stringify({ question }),
    });
  assert.equal((await request("/impact", undefined, "commercial")).status, 403);
  assert.equal((await (await request("/impact")).json()).length, 3);
  assert.equal((await request("/team?month=2026-13")).status, 400);
  assert.equal(
    Number((await (await request("/team?month=2026-01")).json())[0].rate),
    125,
  );
  assert.equal((await request("/chat", " ")).status, 400);
  assert.equal(
    (await (await request("/chat", "Pourquoi ?")).json()).confidence,
    "moyenne",
  );
});
