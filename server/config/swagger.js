const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Task Manager API',
      version: '1.0.0',
      description:
        'A production-ready REST API with JWT authentication, RBAC, task management, and full Swagger documentation.',
      contact: {
        name: 'API Support',
        email: 'support@taskmanager.dev',
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}`,
        description: 'Development Server',
      },
    ],
    components: {
      securitySchemes: {
        // Tell Swagger UI to send the JWT in the Authorization header
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT access token',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  // Glob pattern — finds all JSDoc @swagger comments in route files
  apis: ['./routes/v1/*.js', './controllers/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
