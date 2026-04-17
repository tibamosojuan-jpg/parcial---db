require('dotenv').config();
const express = require('express');

const app = express();
app.use(express.json());

// ── Rutas ──────────────────────────────────────────────────────────────────
const profesoresRoutes = require('./routes/profesores.routes');
const tesisRoutes      = require('./routes/tesis.routes');

app.use('/api/profesores', profesoresRoutes);
app.use('/api/tesis',      tesisRoutes);

// Ruta raíz informativa
app.get('/', (req, res) => {
  res.json({
    mensaje: 'API Parcial Bases de Datos Multimedia - USB 2026-1',
    endpoints: {
      profesores: {
        'POST /api/profesores':       'Registrar un profesor',
        'GET  /api/profesores':       'Listar profesores',
        'GET  /api/profesores/:id':   'Obtener un profesor'
      },
      tesis: {
        'POST /api/tesis':            'Registrar una tesis',
        'GET  /api/tesis':            'Listar tesis',
        'GET  /api/tesis/:id/estado': 'Consultar estado de una tesis'
      }
    }
  });
});

// ── Iniciar servidor ───────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅  Servidor corriendo en http://localhost:${PORT}`);
});
