const express = require('express');
const router  = express.Router();
const { registrarTesis, consultarEstadoTesis, listarTesis } = require('../controllers/tesis.controller');

router.post('/',          registrarTesis);         // Registrar tesis
router.get('/',           listarTesis);             // Listar tesis
router.get('/:id/estado', consultarEstadoTesis);    // Consultar estado de tesis

module.exports = router;
