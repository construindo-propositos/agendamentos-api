const helmet = require('helmet');
const { body, validationResult } = require('express-validator');

const helmetConfig = helmet();

const corsConfig = {
  origin: 'https://construindopropositos.com.br',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

const sanitize = (req, res, next) => next();

const loginValidators = [
  body('email').isEmail(),
  body('senha').isLength({ min: 6 }),
];

const registerValidators = [
  body('nome').notEmpty(),
  body('email').isEmail(),
  body('senha').isLength({ min: 6 }),
  body('telefone').notEmpty(),
];

const agendamentoValidators = [
  body('data').notEmpty(),
  body('hora').notEmpty(),
  body('descricao').notEmpty(),
];

const validateInput = (validators) => validators;

module.exports = {
  helmetConfig,
  corsConfig,
  sanitize,
  validateInput,
  loginValidators,
  registerValidators,
  agendamentoValidators,
  validationResult,
};
