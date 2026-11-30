/**
 * ARQUIVO DE ROTAS: MODALIDADES
 * -----------------------------------------
 * GET  → rotas PÚBLICAS (o site da academia consome sem login)
 * POST, PUT e DELETE → rotas PRIVADAS: passam antes pelo authMiddleware,
 * que confere o Token JWT. Sem token válido a resposta é 401.
 */
const { Router } = require('express');
const ModalidadeController = require('../controllers/ModalidadeController');
const { authMiddleware } = require('../middlewares/auth');

const routes = Router();

routes.get('/modalidades',        ModalidadeController.index);    // Listar
routes.get('/modalidades/:id',    ModalidadeController.show);     // Buscar por ID

routes.post('/modalidades',       authMiddleware, ModalidadeController.store);    // Criar
routes.put('/modalidades/:id',    authMiddleware, ModalidadeController.update);   // Atualizar
routes.delete('/modalidades/:id', authMiddleware, ModalidadeController.destroy);  // Remover

module.exports = routes;
