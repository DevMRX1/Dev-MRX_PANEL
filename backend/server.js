const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// CORS en desarrollo (ajusta origin si deseas restringir)
app.use(cors());
app.use(express.json());

// Servir frontend como estático
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// Proxy RENIEC: GET /api/reniec?dni=12345678
app.get('/api/reniec', async (req, res) => {
  try {
    const { dni } = req.query;
    if (!dni || !/^\d{8}$/.test(dni)) {
      return res.status(400).json({ error: 'DNI inválido. Debe tener 8 dígitos.' });
    }

    const upstream = `https://linear-probe-luggage-paintings.trycloudflare.com/v2/reniec-data/dni=${encodeURIComponent(dni)}`;

    // Node 18+ tiene fetch nativo. Si tu Node es <18, instala node-fetch y crea un wrapper.
    const r = await fetch(upstream);
    if (!r.ok) {
      return res.status(502).json({ error: 'Error en API RENIEC', status: r.status });
    }
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Error consultando RENIEC', details: err?.message || String(err) });
  }
});

// Rutas de conveniencia
app.get('/panel.html', (req, res) => res.sendFile(path.join(frontendPath, 'panel.html')));
app.get('/', (req, res) => res.sendFile(path.join(frontendPath, 'index.html')));

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
