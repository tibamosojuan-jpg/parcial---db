const express = require('express');
const router  = express.Router();
const { registrarProfesor, listarProfesores, obtenerProfesor } = require('../controllers/profesor.controller');

router.post('/',     registrarProfesor);   // Registrar profesor
router.get('/',      listarProfesores);    // Listar profesores
router.get('/:id',   obtenerProfesor);     // Obtener un profesor

module.exports = router;
