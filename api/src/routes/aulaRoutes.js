/**
 * ARQUIVO DE ROTAS: AULAS
 * -----------------------------------------
 * GET  → rotas PÚBLICAS (o site da academia consome sem login)
 * POST, PUT e DELETE → rotas PRIVADAS: passam antes pelo authMiddleware,
 * que confere o Token JWT. Sem token válido a resposta é 401.
 */
const { Router } = require('express');
const AulaController = require('../controllers/AulaController');
const { authMiddleware } = require('../middlewares/auth');

const routes = Router();

routes.get('/aulas',        AulaController.index);    // Listar
routes.get('/aulas/:id',    AulaController.show);     // Buscar por ID

routes.post('/aulas',       authMiddleware, AulaController.store);    // Criar
routes.put('/aulas/:id',    authMiddleware, AulaController.update);   // Atualizar
routes.delete('/aulas/:id', authMiddleware, AulaController.destroy);  // Remover

module.exports = routes;
