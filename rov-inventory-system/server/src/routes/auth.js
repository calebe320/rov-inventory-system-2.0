const express = require('express');
const { body } = require('express-validator');
const { login, getCurrentUser } = require('../controllers/authController');
const auth = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login - Login de usuario
router.post('/login', [
  body('email').isEmail().withMessage('Email válido requerido'),
  body('password').notEmpty().withMessage('Contraseña requerida')
], login);

// GET /api/auth/me - Obtener usuario actual
router.get('/me', auth, getCurrentUser);

module.exports = router;