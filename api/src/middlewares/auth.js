/**
 * ============================================================================
 * MIDDLEWARE DE AUTENTICAÇÃO (auth.js)
 * ============================================================================
 * Middleware = função que fica NO MEIO do caminho entre a requisição e o
 * controller. Funciona como um "segurança na porta" das rotas privadas:
 *   → Se o usuário mandou um Token JWT válido: chama next() e deixa passar
 *   → Se não mandou (ou é inválido):         responde 401 (Não Autorizado)
 *
 * O token é gerado no login (AuthController) e o front envia ele no header:
 *     Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
 * ============================================================================
 */

const jwt = require('jsonwebtoken');

// Chave usada para ASSINAR e VERIFICAR os tokens.
// Em produção ficaria num arquivo .env; aqui deixamos no código por ser didático.
const SECRET = 'ironfit_secret_key';

const authMiddleware = (req, res, next) => {
    const tokenHeader = req.headers['authorization'];

    if (!tokenHeader) {
        return res.status(401).json({ error: 'Acesso negado: nenhum token fornecido.' });
    }

    // "Bearer eyJ..." → ['Bearer', 'eyJ...'] → pegamos a posição 1
    const token = tokenHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'Formato de token inválido.' });
    }

    // jwt.verify confere a assinatura e a validade (expiração) do token
    jwt.verify(token, SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ error: 'Token inválido ou expirado.' });
        }
        req.userId = decoded.id; // deixamos o id do usuário disponível para o controller
        return next();           // libera a requisição para seguir até o controller
    });
};

module.exports = { authMiddleware, SECRET };
