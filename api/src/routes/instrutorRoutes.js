/**
 * ARQUIVO DE ROTAS: INSTRUTORES
 * -----------------------------------------
 * GET  → rotas PÚBLICAS (o site da academia consome sem login)
 * POST, PUT e DELETE → rotas PRIVADAS: passam antes pelo authMiddleware,
 * que confere o Token JWT. Sem token válido a resposta é 401.
 */
const { Router } = require('express');
const InstrutorController = require('../controllers/InstrutorController');
const { authMiddleware } = require('../middlewares/auth');

const routes = Router();

routes.get('/instrutores',        InstrutorController.index);    // Listar
routes.get('/instrutores/:id',    InstrutorController.show);     // Buscar por ID

routes.post('/instrutores',       authMiddleware, InstrutorController.store);    // Criar
routes.put('/instrutores/:id',    authMiddleware, InstrutorController.update);   // Atualizar
routes.delete('/instrutores/:id', authMiddleware, InstrutorController.destroy);  // Remover

module.exports = routes;
