const dbRepositorio = require('../config/db.repositorio');
const dbAcademico   = require('../config/db.academico');

// ── Helper: verifica que el profesor existe y está activo en db_academico ──
const verificarProfesor = async (profesorId) => {
  const [rows] = await dbAcademico.execute(
    'SELECT id, nombres, apellidos, estado FROM profesor WHERE id = ?',
    [profesorId]
  );
  return rows[0] || null;
};

// ── Helper: cuenta tesis activas de un tutor en db_repositorio ──────────────
const contarTesisActivas = async (profesorId) => {
  const ESTADOS_ACTIVOS = ['en_progreso', 'en_revision'];
  const placeholders = ESTADOS_ACTIVOS.map(() => '?').join(',');

  const [rows] = await dbRepositorio.execute(
    `SELECT COUNT(*) AS total
     FROM tesis t
     JOIN estado_tesis et ON et.id = t.estado_id
     WHERE t.tutor_principal_id = ?
       AND et.nombre IN (${placeholders})`,
    [profesorId, ...ESTADOS_ACTIVOS]
  );
  return rows[0].total;
};

// ────────────────────────────────────────────────────────────────────────────
// POST /api/tesis  — Registrar una tesis
// ────────────────────────────────────────────────────────────────────────────
const registrarTesis = async (req, res) => {
  const {
    titulo,
    resumen,
    fecha_inicio,
    fecha_fin_estimada,
    tutor_principal_id,
    cotutor_id,
    autores   // array de { cedula, nombres, apellidos, email, programa }
  } = req.body;

  // Validación básica
  if (!titulo || !tutor_principal_id) {
    return res.status(400).json({ error: 'El titulo y tutor_principal_id son obligatorios.' });
  }

  // ── Regla a): verificar que el tutor principal existe ──
  const tutor = await verificarProfesor(tutor_principal_id);
  if (!tutor) {
    return res.status(404).json({ error: `No existe un profesor con id ${tutor_principal_id}.` });
  }
  if (tutor.estado !== 'activo') {
    return res.status(400).json({ error: `El profesor ${tutor.nombres} ${tutor.apellidos} no está activo.` });
  }

  // ── Regla b): el tutor no puede tener más de 3 tesis activas ──
  const activas = await contarTesisActivas(tutor_principal_id);
  if (activas >= 3) {
    return res.status(409).json({
      error: `El profesor ${tutor.nombres} ${tutor.apellidos} ya tiene ${activas} tesis activas (máximo 3).`
    });
  }

  // ── Verificar cotutor si se proporcionó ──
  if (cotutor_id) {
    const cotutor = await verificarProfesor(cotutor_id);
    if (!cotutor) {
      return res.status(404).json({ error: `No existe un profesor cotutor con id ${cotutor_id}.` });
    }
    if (cotutor_id === tutor_principal_id) {
      return res.status(400).json({ error: 'El tutor principal y el cotutor no pueden ser el mismo profesor.' });
    }
  }

  const conn = await dbRepositorio.getConnection();
  try {
    await conn.beginTransaction();

    // Obtener estado inicial "en_progreso"
    const [[estadoRow]] = await conn.execute(
      "SELECT id FROM estado_tesis WHERE nombre = 'en_progreso' LIMIT 1"
    );
    if (!estadoRow) throw new Error('Estado inicial no encontrado en la base de datos.');

    // Insertar tesis
    const [result] = await conn.execute(
      `INSERT INTO tesis
         (titulo, resumen, fecha_inicio, fecha_fin_estimada, tutor_principal_id, cotutor_id, estado_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        titulo,
        resumen || null,
        fecha_inicio || null,
        fecha_fin_estimada || null,
        tutor_principal_id,
        cotutor_id || null,
        estadoRow.id
      ]
    );
    const tesisId = result.insertId;

    // Registrar entrada en historial
    await conn.execute(
      `INSERT INTO historial_estado (tesis_id, estado_id, observacion, cambiado_por)
       VALUES (?, ?, 'Tesis registrada', 'sistema')`,
      [tesisId, estadoRow.id]
    );

    // Registrar autores si se enviaron
    if (autores && Array.isArray(autores)) {
      for (const a of autores) {
        const { cedula, nombres, apellidos, email, programa } = a;
        // Insertar o reusar autor
        await conn.execute(
          `INSERT INTO autor (cedula, nombres, apellidos, email, programa)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE nombres = VALUES(nombres)`,
          [cedula, nombres, apellidos, email, programa || null]
        );
        const [[autorRow]] = await conn.execute('SELECT id FROM autor WHERE cedula = ?', [cedula]);
        await conn.execute(
          'INSERT IGNORE INTO tesis_autor (tesis_id, autor_id) VALUES (?, ?)',
          [tesisId, autorRow.id]
        );
      }
    }

    await conn.commit();
    return res.status(201).json({ message: 'Tesis registrada exitosamente.', tesis_id: tesisId });

  } catch (err) {
    await conn.rollback();
    console.error(err);
    return res.status(500).json({ error: 'Error interno al registrar la tesis.' });
  } finally {
    conn.release();
  }
};

// ────────────────────────────────────────────────────────────────────────────
// GET /api/tesis/:id/estado  — Consultar el estado de una tesis
// ────────────────────────────────────────────────────────────────────────────
const consultarEstadoTesis = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await dbRepositorio.execute(
      `SELECT t.id, t.titulo, et.nombre AS estado, et.descripcion AS descripcion_estado,
              t.fecha_inicio, t.fecha_fin_estimada,
              t.tutor_principal_id, t.cotutor_id, t.updated_at
       FROM tesis t
       JOIN estado_tesis et ON et.id = t.estado_id
       WHERE t.id = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Tesis no encontrada.' });

    const tesis = rows[0];

    // Enriquecer con nombre del tutor desde db_academico
    const tutor = await verificarProfesor(tesis.tutor_principal_id);
    tesis.tutor_nombre = tutor ? `${tutor.nombres} ${tutor.apellidos}` : 'Desconocido';

    if (tesis.cotutor_id) {
      const cotutor = await verificarProfesor(tesis.cotutor_id);
      tesis.cotutor_nombre = cotutor ? `${cotutor.nombres} ${cotutor.apellidos}` : 'Desconocido';
    }

    // Historial de estados
    const [historial] = await dbRepositorio.execute(
      `SELECT et.nombre AS estado, h.observacion, h.cambiado_por, h.fecha
       FROM historial_estado h
       JOIN estado_tesis et ON et.id = h.estado_id
       WHERE h.tesis_id = ?
       ORDER BY h.fecha DESC`,
      [id]
    );
    tesis.historial = historial;

    return res.json(tesis);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al consultar el estado de la tesis.' });
  }
};

// ────────────────────────────────────────────────────────────────────────────
// GET /api/tesis  — Listar todas las tesis
// ────────────────────────────────────────────────────────────────────────────
const listarTesis = async (req, res) => {
  try {
    const [rows] = await dbRepositorio.execute(
      `SELECT t.id, t.titulo, et.nombre AS estado, t.fecha_inicio,
              t.tutor_principal_id, t.updated_at
       FROM tesis t
       JOIN estado_tesis et ON et.id = t.estado_id
       ORDER BY t.created_at DESC`
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al listar las tesis.' });
  }
};

module.exports = { registrarTesis, consultarEstadoTesis, listarTesis };
