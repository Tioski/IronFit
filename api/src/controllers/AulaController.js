/**
 * ============================================================================
 * CONTROLLER: AulaController (Grade de Horários)
 * ============================================================================
 * CRUD completo de Aulas. Uma aula liga uma Modalidade a um Instrutor.
 *
 *   index   → GET    /aulas             Lista (aceita filtro ?modalidade_id=)  (público)
 *   show    → GET    /aulas/:id         Busca uma pelo ID                      (público)
 *   store   → POST   /aulas             Cria                                   (protegido)
 *   update  → PUT    /aulas/:id         Atualiza                               (protegido)
 *   destroy → DELETE /aulas/:id         Remove                                 (protegido)
 * ============================================================================
 */

const { Aula, Modalidade, Instrutor } = require('../models');
const tratarErro = require('../utils/tratarErro');

// Expressão regular para horário no formato HH:MM (00:00 até 23:59)
const REGEX_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

// O que vem junto com cada aula (JOIN com modalidades e instrutores)
const INCLUDE_PADRAO = [
    { model: Modalidade, as: 'modalidade', attributes: ['id', 'nome', 'icone'] },
    { model: Instrutor,  as: 'instrutor',  attributes: ['id', 'nome'] },
];

/**
 * validar — regras da aula. Retorna mensagem de erro ou null.
 */
async function validar({ dia_semana, horario_inicio, horario_fim, vagas, modalidade_id, instrutor_id }) {
    if (!dia_semana || !horario_inicio || !horario_fim || !vagas || !modalidade_id || !instrutor_id) {
        return 'Todos os campos da aula são obrigatórios.';
    }
    if (!Aula.DIAS_SEMANA.includes(dia_semana)) {
        return `Dia inválido. Use: ${Aula.DIAS_SEMANA.join(', ')}.`;
    }
    if (!REGEX_HORA.test(horario_inicio) || !REGEX_HORA.test(horario_fim)) {
        return 'Horários devem estar no formato HH:MM.';
    }
    // Strings "HH:MM" podem ser comparadas diretamente ("07:00" < "08:00")
    if (horario_fim <= horario_inicio) {
        return 'O horário de término deve ser depois do início.';
    }
    if (Number(vagas) < 1) {
        return 'A aula precisa ter pelo menos 1 vaga.';
    }
    if (!(await Modalidade.findByPk(modalidade_id))) {
        return 'A modalidade informada não existe.';
    }
    if (!(await Instrutor.findByPk(instrutor_id))) {
        return 'O instrutor informado não existe.';
    }
    return null;
}

module.exports = {

    async index(req, res) {
        try {
            // Filtro opcional pela URL: GET /aulas?modalidade_id=2
            const where = {};
            if (req.query.modalidade_id) {
                where.modalidade_id = req.query.modalidade_id;
            }

            const aulas = await Aula.findAll({
                where,
                include: INCLUDE_PADRAO,
                // ENUM no MySQL ordena pela posição na lista (Segunda, Terça, ...)
                order: [['dia_semana', 'ASC'], ['horario_inicio', 'ASC']],
            });
            return res.status(200).json(aulas);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async show(req, res) {
        try {
            const aula = await Aula.findByPk(req.params.id, { include: INCLUDE_PADRAO });
            if (!aula) {
                return res.status(404).json({ error: 'Aula não encontrada.' });
            }
            return res.status(200).json(aula);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async store(req, res) {
        const { dia_semana, horario_inicio, horario_fim, vagas, modalidade_id, instrutor_id } = req.body;

        try {
            const erro = await validar(req.body);
            if (erro) return res.status(400).json({ error: erro });

            const aula = await Aula.create({ dia_semana, horario_inicio, horario_fim, vagas, modalidade_id, instrutor_id });
            return res.status(201).json(aula);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async update(req, res) {
        const { dia_semana, horario_inicio, horario_fim, vagas, modalidade_id, instrutor_id } = req.body;

        try {
            const aula = await Aula.findByPk(req.params.id);
            if (!aula) {
                return res.status(404).json({ error: 'Aula não encontrada.' });
            }

            const erro = await validar(req.body);
            if (erro) return res.status(400).json({ error: erro });

            await aula.update({ dia_semana, horario_inicio, horario_fim, vagas, modalidade_id, instrutor_id });
            return res.status(200).json(aula);
        } catch (err) {
            return tratarErro(res, err);
        }
    },

    async destroy(req, res) {
        try {
            const aula = await Aula.findByPk(req.params.id);
            if (!aula) {
                return res.status(404).json({ error: 'Aula não encontrada.' });
            }

            await aula.destroy();
            return res.status(200).json({ message: 'Aula excluída com sucesso.' });
        } catch (err) {
            return tratarErro(res, err);
        }
    },
};
