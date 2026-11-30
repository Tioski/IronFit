/**
 * ============================================================================
 * CONTROLLER: InstrutorController
 * ============================================================================
 * CRUD completo de Instrutores.
 *
 *   index   → GET    /instrutores       Lista todos (com a modalidade)  (público)
 *   show    → GET    /instrutores/:id   Busca um pelo ID                (público)
 *   store   → POST   /instrutores       Cria                            (protegido)
 *   update  → PUT    /instrutores/:id   Atualiza                        (protegido)
 *   destroy → DELETE /instrutores/:id   Remove                          (protegido)
 * ============================================================================
 */

const { Instrutor, Modalidade, Aula } = require('../models');
const tratarErro = require('../utils/tratarErro');

/**
 * validar — confere os campos obrigatórios e se a modalidade (FK) existe.
 * Retorna uma mensagem de erro (string) ou null se estiver tudo certo.
 */
async function validar({ nome, cref, modalidade_id }) {
    if (!nome || !cref || !modalidade_id) {
        return 'Nome, CREF e modalidade são obrigatórios.';
    }
    const modalidade = await Modalidade.findByPk(modalidade_id);
    if (!modalidade) {
        return 'A modalidade informada não existe.';
    }
    return null;
}

module.exports = {

    async index(req, res) {
        try {
            // include = JOIN com a tabela modalidades, para o front mostrar o nome
            const instrutores = await Instrutor.findAll({
                include: [{ model: Modalidade, as: 'modalidade', attributes: ['id', 'nome', 'icone'] }],
                order:   [['nome', 'ASC']],
            });
            return res.status(200).json(instrutores);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async show(req, res) {
        try {
            const instrutor = await Instrutor.findByPk(req.params.id, {
                include: [
                    { model: Modalidade, as: 'modalidade', attributes: ['id', 'nome'] },
                    { model: Aula, as: 'aulas' },
                ],
            });

            if (!instrutor) {
                return res.status(404).json({ error: 'Instrutor não encontrado.' });
            }
            return res.status(200).json(instrutor);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async store(req, res) {
        const { nome, cref, bio, modalidade_id } = req.body;

        try {
            const erro = await validar(req.body);
            if (erro) return res.status(400).json({ error: erro });

            const instrutor = await Instrutor.create({ nome, cref, bio, modalidade_id });
            return res.status(201).json(instrutor);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async update(req, res) {
        const { nome, cref, bio, modalidade_id } = req.body;

        try {
            const instrutor = await Instrutor.findByPk(req.params.id);
            if (!instrutor) {
                return res.status(404).json({ error: 'Instrutor não encontrado.' });
            }

            const erro = await validar(req.body);
            if (erro) return res.status(400).json({ error: erro });

            await instrutor.update({ nome, cref, bio, modalidade_id });
            return res.status(200).json(instrutor);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async destroy(req, res) {
        try {
            const instrutor = await Instrutor.findByPk(req.params.id);
            if (!instrutor) {
                return res.status(404).json({ error: 'Instrutor não encontrado.' });
            }

            // Regra de negócio: não apagar instrutor que ainda dá aulas
            const qtdAulas = await Aula.count({ where: { instrutor_id: instrutor.id } });
            if (qtdAulas > 0) {
                return res.status(400).json({
                    error: `Não é possível excluir: o instrutor possui ${qtdAulas} aula(s) na grade.`,
                });
            }

            await instrutor.destroy();
            return res.status(200).json({ message: 'Instrutor excluído com sucesso.' });
        } catch (err) {
            return tratarErro(res, err);
        }
    },
};
