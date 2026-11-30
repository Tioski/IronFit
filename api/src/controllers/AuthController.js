/**
 * ============================================================================
 * CONTROLLER: AuthController (Login)
 * ============================================================================
 * Fluxo do login:
 *   1. Recebe { email, password } do corpo da requisição
 *   2. Procura o usuário pelo e-mail
 *   3. Compara a senha digitada com o hash salvo (bcrypt.compare)
 *   4. Se estiver certo, gera e devolve um Token JWT válido por 1 dia
 * ============================================================================
 */

const bcrypt     = require('bcrypt');
const jwt        = require('jsonwebtoken');
const { User }   = require('../models');
const { SECRET } = require('../middlewares/auth');

module.exports = {

    // POST /login
    async login(req, res) {
        const { email, password } = req.body;

        // 400 = Requisição inválida (faltou dado)
        if (!email || !password) {
            return res.status(400).json({ error: 'Informe e-mail e senha.' });
        }

        try {
            const user = await User.findOne({ where: { email } });

            // Por segurança, a mesma mensagem para "usuário não existe" e "senha errada"
            if (!user) {
                return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
            }

            const senhaValida = await bcrypt.compare(password, user.password);
            if (!senhaValida) {
                return res.status(401).json({ error: 'E-mail ou senha incorretos.' });
            }

            const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: '1d' });

            // 200 = OK. Devolvemos o usuário SEM a senha + o token
            return res.status(200).json({
                user: { id: user.id, name: user.name, email: user.email },
                token,
            });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ error: 'Erro interno do servidor.' });
        }
    },
};
