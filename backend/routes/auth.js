// auth.js
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const router = express.Router();

const SECRET = process.env.JWT_SECRET || "mrx_dev_secret";

// Nota: en producción usa DB (Mongo/MySQL). Aquí usamos memoria para demo.
const users = []; // [{ user, passHash }]

router.post("/register", async (req, res) => {
  try {
    const { user, pass } = req.body;
    if (!user || !pass) return res.status(400).json({ error: "Datos incompletos" });

    if (users.find(u => u.user === user)) return res.status(400).json({ error: "Usuario ya existe" });

    const hash = await bcrypt.hash(pass, 10);
    users.push({ user, passHash: hash });
    return res.json({ status: "ok" });
  } catch (err) {
    return res.status(500).json({ error: "Error interno" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { user, pass } = req.body;
    const u = users.find(x => x.user === user);
    if (!u) return res.status(400).json({ error: "Usuario no encontrado" });

    const ok = await bcrypt.compare(pass, u.passHash);
    if (!ok) return res.status(401).json({ error: "Credenciales inválidas" });

    const token = jwt.sign({ user }, SECRET, { expiresIn: "3h" });
    return res.json({ token, user });
  } catch (err) {
    return res.status(500).json({ error: "Error interno" });
  }
});

module.exports = router;