/**
 * ============================================================================
 * MODEL: Aula (Grade de Horários)
 * ============================================================================
 * Cada registro é uma aula da grade semanal (ex: Spinning, Segunda, 07:00).
 *
 * É a tabela que LIGA as outras duas:
 *   - Aula PERTENCE A uma Modalidade → FK modalidade_id
 *   - Aula PERTENCE A um Instrutor   → FK instrutor_id
 *
 * Campos:
 *   - dia_semana:     "Segunda", "Terça", ... "Sábado"
 *   - horario_inicio: "HH:MM"
 *   - horario_fim:    "HH:MM"
 *   - vagas:          Quantidade máxima de alunos na aula
 * ============================================================================
 */

const { DataTypes } = require('sequelize');
const sequelize     = require('../config/database');

// Lista fixa de dias aceitos — usada no ENUM e exportada para o controller validar
const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const Aula = sequelize.define('Aula', {
    id: {
        type:          DataTypes.INTEGER,
        primaryKey:    true,
        autoIncrement: true,
    },
    dia_semana: {
        type:      DataTypes.ENUM(...DIAS_SEMANA), // só aceita os valores da lista
        allowNull: false,
    },
    horario_inicio: {
        type:      DataTypes.STRING(5),
        allowNull: false,
    },
    horario_fim: {
        type:      DataTypes.STRING(5),
        allowNull: false,
    },
    vagas: {
        type:      DataTypes.INTEGER,
        allowNull: false,
        validate:  { min: 1 }, // Sequelize rejeita valores menores que 1
    },
    // modalidade_id e instrutor_id são criados pelas associações (models/index.js)
}, {
    tableName: 'aulas',
});

Aula.DIAS_SEMANA = DIAS_SEMANA;

module.exports = Aula;
