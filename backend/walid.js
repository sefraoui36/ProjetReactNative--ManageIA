const { Router } = require("express");

// À monter après le middleware d'authentification, avec un pool par entreprise.
module.exports = function walidRouter(pool, askAgent) {
  const router = Router();
  router.use((req, res, next) => {
    if (req.user?.role !== "manager") return res.sendStatus(403);
    next();
  });

  router.get("/team", async (req, res) => {
    const { month } = req.query;
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.sendStatus(400);
    }
    const result = await pool.query(
      "SELECT commercial_id, name, sales, goal, round(100*sales/goal,1) AS rate FROM walid.team WHERE month=$1 ORDER BY name",
      [month + "-01"],
    );
    res.json(result.rows);
  });

  router.get("/impact", async (_req, res) => {
    res.json(
      (await pool.query("SELECT * FROM walid.impact ORDER BY applied_at DESC"))
        .rows,
    );
  });

  router.post("/chat", async (req, res) => {
    const question = req.body?.question;
    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 1000
    ) {
      return res.sendStatus(400);
    }
    try {
      const reply = await askAgent({
        question: question.trim(),
        userId: req.user.id,
      });
      if (
        !reply?.text?.trim() ||
        !["faible", "moyenne", "elevee"].includes(reply.confidence)
      ) {
        return res.sendStatus(502);
      }
      res.json({ text: reply.text, confidence: reply.confidence });
    } catch {
      res.sendStatus(502);
    }
  });
  return router;
};
