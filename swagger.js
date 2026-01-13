const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Agendamentos Profissionais',
      version: '1.0.0',
      description: 'API REST para gerenciamento de agendamentos com autenticação JWT, Google Calendar e PostgreSQL',
      contact: {
        name: 'Suporte Técnico',
        url: 'https://construindopropositos.com.br',
        email: 'suporte@construindopropositos.com.br',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'https://construindopropositos.com.br',
        description: 'Servidor de Produção',
      },
      {
        url: 'http://localhost:3000',
        description: 'Servidor Local',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token JWT obtido no /api/login',
        },
      },
      schemas: {
        Usuario: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            nome: { type: 'string' },
            email: { type: 'string', format: 'email' },
            telefone: { type: 'string' },
            ativo: { type: 'boolean' },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
        Agendamento: {
          type: 'object',
          properties: {
            id: { type: 'integer' },
            usuario_id: { type: 'integer' },
            data: { type: 'string', format: 'date' },
            hora: { type: 'string' },
            descricao: { type: 'string' },
            status: { type: 'string', enum: ['pendente', 'confirmado', 'cancelado'] },
            created_at: { type: 'string', format: 'date-time' },
          },
        },
      },
      tags: [
        { name: 'Autenticação', description: 'Login e Registro' },
        { name: 'Agendamentos', description: 'Gerenciamento de Agendamentos' },
        { name: 'Health', description: 'Status da API' },
      ],
    },
  },
  apis: ['/home/agendamentos/server.js'],
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };
