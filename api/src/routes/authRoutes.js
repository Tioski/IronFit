/**
 * ARQUIVO DE ROTAS: AUTENTICAÇÃO
 * -----------------------------------------
 * POST /login → recebe e-mail e senha e devolve o Token JWT.
 */
const { Router } = require('express');
const AuthController = require('../controllers/AuthController');

const routes = Router();

routes.post('/login', AuthController.login);

module.exports = routes;
