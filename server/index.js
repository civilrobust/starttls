import express from "express";
import nodemailer from "nodemailer";

const app = express();
app.use(express.json());

// CORS for Vite dev server
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.get("/health", (req, res) => res.json({ ok: true }));

app.post("/api/test-starttls", async (req, res) => {
  try {
    const { host, port, user, pass } = req.body || {};
    if (!host || !port || !user || !pass) {
      return res.status(400).json({ ok: false, error: "Missing host/port/user/pass" });
    }

    const transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: false,
      requireTLS: true,
      auth: { user, pass }
    });

    await transporter.verify();
    return res.json({ ok: true, message: "STARTTLS + AUTH verification succeeded" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message ?? String(err) });
  }
});

app.post("/api/send-test-mail", async (req, res) => {
  try {
    const { host, port, user, pass, to, subject, text } = req.body || {};
    if (!host || !port || !user || !pass || !to) {
      return res.status(400).json({ ok: false, error: "Missing host/port/user/pass/to" });
    }

    const transporter = nodemailer.createTransport({
      host,
      port: Number(port),
      secure: false,
      requireTLS: true,
      auth: { user, pass }
    });

    const info = await transporter.sendMail({
      from: user,
      to,
      subject: subject || "NHS.net STARTTLS test",
      text: text || "Test message sent successfully via STARTTLS."
    });

    return res.json({ ok: true, messageId: info.messageId });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message ?? String(err) });
  }
});

app.listen(8787, () => console.log("SMTP tester server listening on http://localhost:8787"));
