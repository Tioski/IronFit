/**
 * ============================================================================
 * MODEL: Instrutor
 * ============================================================================
 * Professores da academia, exibidos na seção "Nossa Equipe" do site.
 *
 * Relacionamentos (definidos em models/index.js):
 *   - Instrutor PERTENCE A uma Modalidade  → chave estrangeira modalidade_id
 *   - Instrutor TEM MUITAS Aulas
 *
 * Campos:
 *   - nome:          Nome completo
 *   - cref:          Registro no Conselho de Educação Física (ex: "012345-G/SC")
 *   - bio:           Pequena apresentação
 *   - modalidade_id: FK → modalidades.id (especialidade principal)
 * ============================================================================
 */

const { DataTypes } = require('sequelize');
const sequelize     = require('../config/database');

const Instrutor = sequelize.define('Instrutor', {
    id: {
        type:          DataTypes.INTEGER,
        primaryKey:    true,
        autoIncrement: true,
    },
    nome: {
        type:      DataTypes.STRING(100),
        allowNull: false,
    },
    cref: {
        type:      DataTypes.STRING(20),
        allowNull: false,
        unique:    true, // cada registro profissional é único
    },
    bio: {
        type:      DataTypes.TEXT,
        allowNull: true, // opcional
    },
    // A coluna modalidade_id (chave estrangeira) é criada pela associação
    // belongsTo em models/index.js.
}, {
    tableName: 'instrutores',
});

module.exports = Instrutor;
