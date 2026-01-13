const rateLimit = require('express-rate-limit');

const trustedIPs = ['127.0.0.1', '::1', '192.168.1.1'];

const rateLimiters = {
  global: rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 1000,
    message: 'Limite global excedido',
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => trustedIPs.includes(req.ip)
  }),

  login: rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    skipSuccessfulRequests: true,
    message: 'Muitas tentativas de login',
    standardHeaders: true,
    skip: (req) => trustedIPs.includes(req.ip)
  }),

  register: rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 3,
    message: 'Muitas tentativas de registro',
    standardHeaders: true,
    skip: (req) => trustedIPs.includes(req.ip)
  }),

  api: rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    message: 'Limite de requisições excedido',
    standardHeaders: true,
    skip: (req) => trustedIPs.includes(req.ip)
  }),

  agenda: rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    message: 'Limite de consultas excedido',
    standardHeaders: true,
    skip: (req) => trustedIPs.includes(req.ip)
  }),

  criarAgendamento: rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    message: 'Muitos agendamentos',
    standardHeaders: true,
    skip: (req) => trustedIPs.includes(req.ip)
  })
};

module.exports = { rateLimiters, trustedIPs };
