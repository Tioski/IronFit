/**
 * ============================================================================
 * CONTROLLER: PlanoController
 * ============================================================================
 * CRUD completo de Planos.
 *
 *   index   → GET    /planos       Lista (do mais curto ao mais longo)  (público)
 *   show    → GET    /planos/:id   Busca um pelo ID              (público)
 *   store   → POST   /planos       Cria                          (protegido)
 *   update  → PUT    /planos/:id   Atualiza                      (protegido)
 *   destroy → DELETE /planos/:id   Remove                        (protegido)
 * ============================================================================
 */

const { Plano } = require('../models');
const tratarErro = require('../utils/tratarErro');

function validar({ nome, preco, duracao_meses, descricao }) {
    if (!nome || preco === undefined || preco === '' || !duracao_meses || !descricao) {
        return 'Nome, preço, duração e descrição são obrigatórios.';
    }
    if (isNaN(Number(preco)) || Number(preco) < 0) {
        return 'Preço inválido.';
    }
    if (Number(duracao_meses) < 1) {
        return 'A duração deve ser de pelo menos 1 mês.';
    }
    return null;
}

module.exports = {

    async index(req, res) {
        try {
            const planos = await Plano.findAll({ order: [['duracao_meses', 'ASC']] });
            return res.status(200).json(planos);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async show(req, res) {
        try {
            const plano = await Plano.findByPk(req.params.id);
            if (!plano) {
                return res.status(404).json({ error: 'Plano não encontrado.' });
            }
            return res.status(200).json(plano);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async store(req, res) {
        const { nome, preco, duracao_meses, descricao, destaque } = req.body;

        const erro = validar(req.body);
        if (erro) return res.status(400).json({ error: erro });

        try {
            const plano = await Plano.create({ nome, preco, duracao_meses, descricao, destaque: !!destaque });
            return res.status(201).json(plano);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async update(req, res) {
        const { nome, preco, duracao_meses, descricao, destaque } = req.body;

        try {
            const plano = await Plano.findByPk(req.params.id);
            if (!plano) {
                return res.status(404).json({ error: 'Plano não encontrado.' });
            }

            const erro = validar(req.body);
            if (erro) return res.status(400).json({ error: erro });

            await plano.update({ nome, preco, duracao_meses, descricao, destaque: !!destaque });
            return res.status(200).json(plano);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async destroy(req, res) {
        try {
            const plano = await Plano.findByPk(req.params.id);
            if (!plano) {
                return res.status(404).json({ error: 'Plano não encontrado.' });
            }

            await plano.destroy();
            return res.status(200).json({ message: 'Plano excluído com sucesso.' });
        } catch (err) {
            return tratarErro(res, err);
        }
    },
};
