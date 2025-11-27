// name.js
const express = require("express");
const router = express.Router();

// Demo: devuelve coincidencias de ejemplo.
// En producción aquí integras la API de tu proveedor (FAKERSYS o la que uses)
router.get("/", async (req, res) => {
  const { nombre = "", paterno = "", materno = "" } = req.query;

  // demo filtrado simple
  const demo = [
    { nombres: "Juan Carlos", apellido_paterno: "Perez", apellido_materno: "Lopez", dni: "12345678", ciudad: "Lima" },
    { nombres: "Ana Maria", apellido_paterno: "Gonzalez", apellido_materno: "Torres", dni: "87654321", ciudad: "Arequipa" },
    { nombres: "Maria Fernanda", apellido_paterno: "Lopez", apellido_materno: "Soto", dni: "45678912", ciudad: "Trujillo" }
  ];

  const found = demo.filter(p =>
    p.nombres.toLowerCase().includes(nombre.toLowerCase()) &&
    p.apellido_paterno.toLowerCase().includes(paterno.toLowerCase()) &&
    p.apellido_materno.toLowerCase().includes(materno.toLowerCase())
  );

  return res.json({ results: found });
});

module.exports = router;