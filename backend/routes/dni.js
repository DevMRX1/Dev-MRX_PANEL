// dni.js
const express = require("express");
const fetch = require("node-fetch");
const router = express.Router();

const FAKERSYS_USER = process.env.FAKERSYS_USER || "FREE_7";

router.get("/:dni", async (req, res) => {
  const dni = req.params.dni;
  if (!/^\d{8}$/.test(dni)) return res.status(400).json({ error: "DNI inválido" });

  // Llamada al servicio externo desde el backend (clave en .env si aplica)
  const url = https://linear-probe-luggage-paintings.trycloudflare.com/v2/reniec-data/dni=;

  try {
    const r = await fetch(url, { timeout: 8000 });
    const data = await r.json();
    return res.json(data);
  } catch (err) {
    console.error("Error DNI fetch:", err.message || err);
    return res.status(502).json({ error: "Error consultando servicio externo" });
  }
});

module.exports = router;