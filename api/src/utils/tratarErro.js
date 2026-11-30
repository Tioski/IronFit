/**
 * ============================================================================
 * FUNÇÃO AUXILIAR: tratarErro
 * ============================================================================
 * Usada dentro do catch() de todos os controllers para decidir o STATUS HTTP:
 *
 *   - Erro de validação do Sequelize (ex: vagas = 0, campo nulo)  → 400
 *   - Valor repetido em campo unique (ex: CREF já cadastrado)      → 400
 *   - Chave estrangeira inválida / registro com vínculos           → 400
 *   - Qualquer outro erro inesperado (banco fora do ar, bug...)    → 500
 *
 * Assim não repetimos esse if/else em todos os métodos.
 * ============================================================================
 */

function tratarErro(res, err) {
    if (err.name === 'SequelizeValidationError') {
        // err.errors é uma lista com cada campo que falhou
        return res.status(400).json({ error: err.errors.map(e => e.message).join(' | ') });
    }

    if (err.name === 'SequelizeUniqueConstraintError') {
        return res.status(400).json({ error: 'Já existe um registro com esse valor (campo único).' });
    }

    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return res.status(400).json({ error: 'Operação inválida: existem registros relacionados.' });
    }

    console.error(err); // mostra o erro completo no terminal da API
    return res.status(500).json({ error: 'Erro interno do servidor.' });
}

module.exports = tratarErro;
