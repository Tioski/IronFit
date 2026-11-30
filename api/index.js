/**
 * ============================================================================
 * IRONFIT ACADEMIA API — PONTO DE ENTRADA (index.js)
 * ============================================================================
 * Aqui nós:
 *   1. Criamos o servidor Express
 *   2. Configuramos os middlewares globais (CORS e JSON)
 *   3. Registramos as rotas de cada módulo
 *   4. Sincronizamos os Models com o MySQL (cria as tabelas)
 *   5. Rodamos a carga inicial de dados (seed)
 *   6. Ligamos o servidor na porta 3000
 * ============================================================================
 */

const express = require('express');
const cors    = require('cors');

// Importando de models/index.js garante que os RELACIONAMENTOS já foram definidos
const { sequelize } = require('./src/models');
const seed          = require('./src/database/seed');

// Um arquivo de rotas por módulo
const authRoutes       = require('./src/routes/authRoutes');
const modalidadeRoutes = require('./src/routes/modalidadeRoutes');
const instrutorRoutes  = require('./src/routes/instrutorRoutes');
const aulaRoutes       = require('./src/routes/aulaRoutes');
const planoRoutes      = require('./src/routes/planoRoutes');

const app = express();

// cors()         → permite que o site (outra origem/porta) acesse a API
// express.json() → transforma o corpo JSON da requisição em req.body
app.use(cors());
app.use(express.json());

// ─── Rotas ───────────────────────────────────────────────────────────────────
app.use(authRoutes);        // POST /login
app.use(modalidadeRoutes);  // /modalidades
app.use(instrutorRoutes);   // /instrutores
app.use(aulaRoutes);        // /aulas
app.use(planoRoutes);       // /planos

// Qualquer rota que não exista cai aqui → 404
app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada.' });
});

const PORT = 3000;

/**
 * sequelize.sync() cria as tabelas que ainda não existem.
 * { force: false } → NÃO apaga os dados ao reiniciar.
 * (Se mudar a estrutura de um model, use { force: true } UMA vez para recriar.)
 */
sequelize.sync({ force: false })
    .then(async () => {
        console.log('✅ Banco de dados conectado e sincronizado.');
        await seed();
        app.listen(PORT, () => console.log(`🚀 API rodando em http://localhost:${PORT}`));
    })
    .catch(err => {
        console.error('❌ Falha ao conectar no banco de dados:', err.message);
    });
