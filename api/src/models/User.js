/**
 * ============================================================================
 * MODEL: User (Usuário Administrador)
 * ============================================================================
 * Usuários que podem entrar no painel administrativo.
 * A senha é salva CRIPTOGRAFADA com bcrypt (nunca em texto puro!).
 * ============================================================================
 */

const { DataTypes } = require('sequelize');
const sequelize     = require('../config/database');

const User = sequelize.define('User', {
    id: {
        type:          DataTypes.INTEGER,
        primaryKey:    true,
        autoIncrement: true,
    },
    name: {
        type:      DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type:      DataTypes.STRING,
        allowNull: false,
        unique:    true, // não pode existir dois usuários com o mesmo e-mail
    },
    password: {
        type:      DataTypes.STRING,
        allowNull: false, // aqui fica o HASH gerado pelo bcrypt
    },
}, {
    tableName: 'usuarios',
});

module.exports = User;
