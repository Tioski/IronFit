/**
 * ============================================================================
 * MODEL: Plano
 * ============================================================================
 * Planos de matrícula exibidos na seção "Planos" do site.
 *
 * Campos:
 *   - nome:          Nome do plano (ex: "Trimestral")
 *   - preco:         Valor MENSAL em reais (DECIMAL evita erro de arredondamento)
 *   - duracao_meses: Tempo de fidelidade em meses
 *   - descricao:     Benefícios do plano
 *   - destaque:      true = aparece como "Mais Popular" no site
 * ============================================================================
 */

const { DataTypes } = require('sequelize');
const sequelize     = require('../config/database');

const Plano = sequelize.define('Plano', {
    id: {
        type:          DataTypes.INTEGER,
        primaryKey:    true,
        autoIncrement: true,
    },
    nome: {
        type:      DataTypes.STRING(60),
        allowNull: false,
    },
    preco: {
        type:      DataTypes.DECIMAL(8, 2), // até 999999.99
        allowNull: false,
        validate:  { min: 0 },
    },
    duracao_meses: {
        type:      DataTypes.INTEGER,
        allowNull: false,
        validate:  { min: 1 },
    },
    descricao: {
        type:      DataTypes.TEXT,
        allowNull: false,
    },
    destaque: {
        type:         DataTypes.BOOLEAN,
        allowNull:    false,
        defaultValue: false,
    },
}, {
    tableName: 'planos',
});

module.exports = Plano;
