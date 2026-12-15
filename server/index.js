const path = require("path");
const express = require("express");
const { sendToSupport } = require("./support");

const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const formTokens = new Map();
const TOKEN_EXPIRATION = 30 * 60 * 1000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(
  express.static(path.join(__dirname, "..", "public"), {
    extensions: ["html"],
  }),
);

app.get("/contact/token", (req, res) => {
  const token = crypto.randomUUID();

  formTokens.set(token, Date.now());

  setTimeout(() => {
    formTokens.delete(token);
  }, TOKEN_EXPIRATION).unref();

  res.set("Cache-Control", "no-store");
  res.json({ token });
});

app.post("/contact", (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";

  const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
  const message =
    typeof req.body.message === "string" ? req.body.message.trim() : "";
  const website = req.body.website;

  if (website !== undefined && website !== "") {
    return res.json({ ok: true });
  }

  const token = req.body.token;

  if (!formTokens.has(token)) {
    return res.json({ ok: true });
  }

  const loadedAt = formTokens.get(token);
  formTokens.delete(token);
  const submittedAt = Date.now();

  const elapsedTime = submittedAt - loadedAt;

  if (elapsedTime < 3000 || elapsedTime > TOKEN_EXPIRATION) {
    return res.json({ ok: true });
  }

  if (!name || !email || !message) {
    return res.status(400).json({
      ok: false,
      error: "Please fill in your name, email and message.",
    });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
