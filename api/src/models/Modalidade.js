/**
 * ============================================================================
 * MODEL: Modalidade
 * ============================================================================
 * Tipos de treino/aula que a academia oferece (Musculação, Spinning, Yoga...).
 *
 * É a tabela "PAI" do sistema:
 *   - Uma Modalidade TEM MUITOS Instrutores (especialidade do instrutor)
 *   - Uma Modalidade TEM MUITAS Aulas na grade de horários
 * (os relacionamentos ficam definidos em models/index.js)
 *
 * Campos:
 *   - nome:      Nome da modalidade (ex: "Musculação")
 *   - descricao: Texto exibido no card do site
 *   - icone:     Classe do Phosphor Icons (ex: "ph ph-barbell")
 * ============================================================================
 */

const { DataTypes } = require('sequelize');
const sequelize     = require('../config/database');

const Modalidade = sequelize.define('Modalidade', {
    id: {
        type:          DataTypes.INTEGER,
        primaryKey:    true,
        autoIncrement: true,
    },
    nome: {
        type:      DataTypes.STRING(60),
        allowNull: false,
        unique:    true,
    },
    descricao: {
        type:      DataTypes.TEXT, // TEXT aceita textos longos (STRING vai até 255)
        allowNull: false,
    },
    icone: {
        type:         DataTypes.STRING(60),
        allowNull:    false,
        defaultValue: 'ph ph-barbell',
    },
}, {
    tableName: 'modalidades', // nome da tabela no MySQL
});

module.exports = Modalidade;
