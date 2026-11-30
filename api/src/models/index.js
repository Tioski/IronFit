/**
 * ============================================================================
 * MODELS + RELACIONAMENTOS (models/index.js)
 * ============================================================================
 * Este arquivo importa todos os Models e define COMO as tabelas se
 * relacionam. É aqui que nascem as CHAVES ESTRANGEIRAS (FKs).
 *
 * Diagrama (modelo relacional):
 *
 *   modalidades (1) ─────< (N) instrutores
 *        │                       │
 *       (1)                     (1)
 *        │                       │
 *        └──────< (N) aulas >────┘
 *
 *   - hasMany   → "tem muitos"  (lado 1 da relação)
 *   - belongsTo → "pertence a"  (lado N, é onde a coluna FK fica)
 *
 * onDelete: 'RESTRICT' → o banco NÃO deixa apagar uma modalidade/instrutor
 * que ainda tenha registros ligados a ele (evita aulas "órfãs").
 *
 * Os controllers importam os models DESTE arquivo, assim as associações
 * sempre estão carregadas.
 * ============================================================================
 */

const sequelize  = require('../config/database');
const User       = require('./User');
const Modalidade = require('./Modalidade');
const Instrutor  = require('./Instrutor');
const Aula       = require('./Aula');
const Plano      = require('./Plano');

// ── Modalidade 1:N Instrutor ────────────────────────────────────────────────
Modalidade.hasMany(Instrutor, { foreignKey: 'modalidade_id', as: 'instrutores' });
Instrutor.belongsTo(Modalidade, {
    foreignKey: { name: 'modalidade_id', allowNull: false },
    as:         'modalidade',
    onDelete:   'RESTRICT',
});

// ── Modalidade 1:N Aula ─────────────────────────────────────────────────────
Modalidade.hasMany(Aula, { foreignKey: 'modalidade_id', as: 'aulas' });
Aula.belongsTo(Modalidade, {
    foreignKey: { name: 'modalidade_id', allowNull: false },
    as:         'modalidade',
    onDelete:   'RESTRICT',
});

// ── Instrutor 1:N Aula ──────────────────────────────────────────────────────
Instrutor.hasMany(Aula, { foreignKey: 'instrutor_id', as: 'aulas' });
Aula.belongsTo(Instrutor, {
    foreignKey: { name: 'instrutor_id', allowNull: false },
    as:         'instrutor',
    onDelete:   'RESTRICT',
});

module.exports = { sequelize, User, Modalidade, Instrutor, Aula, Plano };
