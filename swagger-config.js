const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Agendamentos Profissionais',
      version: '1.0.0',
      description: 'Sistema completo de agendamentos com autenticação JWT e integração Google Calendar',
      contact: {
        name: 'Construindo Propósitos',
        url: 'https://construindopropositos.com.br',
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
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Autenticação JWT. Use o token obtido no login.',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./server.js'],
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };
