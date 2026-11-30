/**
 * ============================================================================
 * CONFIGURAÇÃO DO BANCO DE DADOS (database.js)
 * ============================================================================
 * O Sequelize é um ORM (Object Relational Mapper): ele permite trabalhar com
 * o banco usando OBJETOS JavaScript, em vez de escrever SQL na mão.
 *
 * Aqui criamos e exportamos a conexão com o MySQL.
 * Todos os Models importam este arquivo para saber "onde" está o banco.
 *
 * ANTES DE RODAR: crie o banco no MySQL com o comando
 *     CREATE DATABASE academia;
 * (as TABELAS são criadas automaticamente pelo sequelize.sync())
 * ============================================================================
 */

const { Sequelize } = require('sequelize');

/**
 * new Sequelize(banco, usuario, senha, opções)
 *   - 'academia' → nome do banco criado no MySQL
 *   - 'root'     → usuário do MySQL
 *   - 'info2k26' → senha do MySQL (troque pela senha da sua máquina)
 */
const sequelize = new Sequelize('academia', 'root', 'info2k26', {
    host:    'localhost',
    port:    3306,
    dialect: 'mysql',
    logging: false, // true = mostra no console o SQL gerado (bom para estudar/debugar)
});

module.exports = sequelize;
