const dbAcademico = require('../config/db.academico');

// POST /api/profesores  — Registrar un profesor
const registrarProfesor = async (req, res) => {
  const { cedula, nombres, apellidos, email, telefono, fecha_vinculacion, titulos } = req.body;

  if (!cedula || !nombres || !apellidos || !email) {
    return res.status(400).json({ error: 'Los campos cedula, nombres, apellidos y email son obligatorios.' });
  }

  const conn = await dbAcademico.getConnection();
  try {
    await conn.beginTransaction();

    // Insertar profesor
    const [result] = await conn.execute(
      `INSERT INTO profesor (cedula, nombres, apellidos, email, telefono, fecha_vinculacion)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [cedula, nombres, apellidos, email, telefono || null, fecha_vinculacion || null]
    );

    const profesorId = result.insertId;

    // Insertar títulos académicos si se enviaron
    if (titulos && Array.isArray(titulos)) {
      for (const t of titulos) {
        const { titulo_id, institucion, anio_obtencion } = t;
        if (titulo_id && institucion && anio_obtencion) {
          await conn.execute(
            `INSERT INTO profesor_titulo (profesor_id, titulo_id, institucion, anio_obtencion)
             VALUES (?, ?, ?, ?)`,
            [profesorId, titulo_id, institucion, anio_obtencion]
          );
        }
      }
    }

    await conn.commit();
    return res.status(201).json({ message: 'Profesor registrado exitosamente.', profesor_id: profesorId });

  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya existe un profesor con esa cédula o email.' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Error interno al registrar el profesor.' });
  } finally {
    conn.release();
  }
};

// GET /api/profesores  — Listar todos los profesores
const listarProfesores = async (req, res) => {
  try {
    const [rows] = await dbAcademico.execute(
      `SELECT p.*, GROUP_CONCAT(ta.nombre ORDER BY ta.nivel SEPARATOR ', ') AS titulos
       FROM profesor p
       LEFT JOIN profesor_titulo pt ON pt.profesor_id = p.id
       LEFT JOIN titulo_academico ta ON ta.id = pt.titulo_id
       GROUP BY p.id
       ORDER BY p.apellidos, p.nombres`
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al obtener los profesores.' });
  }
};

// GET /api/profesores/:id
const obtenerProfesor = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await dbAcademico.execute(
      `SELECT p.*, ta.nombre AS titulo, pt.institucion, pt.anio_obtencion
       FROM profesor p
       LEFT JOIN profesor_titulo pt ON pt.profesor_id = p.id
       LEFT JOIN titulo_academico ta ON ta.id = pt.titulo_id
       WHERE p.id = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Profesor no encontrado.' });
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error al obtener el profesor.' });
  }
};

module.exports = { registrarProfesor, listarProfesores, obtenerProfesor };
