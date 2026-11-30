/**
 * ============================================================================
 * CONTROLLER: ModalidadeController
 * ============================================================================
 * CRUD completo de Modalidades.
 *
 *   index   → GET    /modalidades       Lista todas            (público)
 *   show    → GET    /modalidades/:id   Busca uma pelo ID      (público)
 *   store   → POST   /modalidades       Cria                   (protegido)
 *   update  → PUT    /modalidades/:id   Atualiza               (protegido)
 *   destroy → DELETE /modalidades/:id   Remove                 (protegido)
 *
 * Códigos HTTP usados:
 *   200 OK | 201 Created | 400 Bad Request | 404 Not Found | 500 Server Error
 * ============================================================================
 */

const { Modalidade, Instrutor, Aula } = require('../models');
const tratarErro = require('../utils/tratarErro');

module.exports = {

    async index(req, res) {
        try {
            // SELECT * FROM modalidades ORDER BY nome
            const modalidades = await Modalidade.findAll({ order: [['nome', 'ASC']] });
            return res.status(200).json(modalidades);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async show(req, res) {
        try {
            // findByPk = busca pela chave primária.
            // include traz junto os instrutores dessa modalidade (JOIN)
            const modalidade = await Modalidade.findByPk(req.params.id, {
                include: [{ model: Instrutor, as: 'instrutores' }],
            });

            if (!modalidade) {
                return res.status(404).json({ error: 'Modalidade não encontrada.' });
            }
            return res.status(200).json(modalidade);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async store(req, res) {
        const { nome, descricao, icone } = req.body;

        if (!nome || !descricao) {
            return res.status(400).json({ error: 'Nome e descrição são obrigatórios.' });
        }

        try {
            // INSERT INTO modalidades (...) VALUES (...)
            const modalidade = await Modalidade.create({ nome, descricao, icone: icone || undefined });
            return res.status(201).json(modalidade); // 201 = recurso criado
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async update(req, res) {
        const { nome, descricao, icone } = req.body;

        if (!nome || !descricao) {
            return res.status(400).json({ error: 'Nome e descrição são obrigatórios.' });
        }

        try {
            const modalidade = await Modalidade.findByPk(req.params.id);
            if (!modalidade) {
                return res.status(404).json({ error: 'Modalidade não encontrada.' });
            }

            // UPDATE modalidades SET ... WHERE id = ?
            await modalidade.update({ nome, descricao, icone: icone || modalidade.icone });
            return res.status(200).json(modalidade);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async destroy(req, res) {
        try {
            const modalidade = await Modalidade.findByPk(req.params.id);
            if (!modalidade) {
                return res.status(404).json({ error: 'Modalidade não encontrada.' });
            }

            // Regra de negócio: não apagar modalidade que ainda está em uso
            const qtdInstrutores = await Instrutor.count({ where: { modalidade_id: modalidade.id } });
            const qtdAulas       = await Aula.count({ where: { modalidade_id: modalidade.id } });

            if (qtdInstrutores > 0 || qtdAulas > 0) {
                return res.status(400).json({
                    error: `Não é possível excluir: a modalidade possui ${qtdInstrutores} instrutor(es) e ${qtdAulas} aula(s) vinculados.`,
                });
            }

            await modalidade.destroy(); // DELETE FROM modalidades WHERE id = ?
            return res.status(200).json({ message: 'Modalidade excluída com sucesso.' });
        } catch (err) {
            return tratarErro(res, err);
        }
    },
};
