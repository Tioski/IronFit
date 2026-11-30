/**
 * ARQUIVO DE ROTAS: PLANOS
 * -----------------------------------------
 * GET  → rotas PÚBLICAS (o site da academia consome sem login)
 * POST, PUT e DELETE → rotas PRIVADAS: passam antes pelo authMiddleware,
 * que confere o Token JWT. Sem token válido a resposta é 401.
 */
const { Router } = require('express');
const PlanoController = require('../controllers/PlanoController');
const { authMiddleware } = require('../middlewares/auth');

const routes = Router();

routes.get('/planos',        PlanoController.index);    // Listar
routes.get('/planos/:id',    PlanoController.show);     // Buscar por ID

routes.post('/planos',       authMiddleware, PlanoController.store);    // Criar
routes.put('/planos/:id',    authMiddleware, PlanoController.update);   // Atualizar
routes.delete('/planos/:id', authMiddleware, PlanoController.destroy);  // Remover

module.exports = routes;
