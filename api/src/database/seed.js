/**
 * ============================================================================
 * CARGA INICIAL DE DADOS (seed.js)
 * ============================================================================
 * Popula o banco com dados de teste na PRIMEIRA vez que a API sobe.
 * Se já existir algum dado, não faz nada (evita duplicar registros).
 *
 * Ordem importa por causa das chaves estrangeiras:
 *   1º Modalidades (tabela pai) → 2º Instrutores → 3º Aulas
 * ============================================================================
 */

const bcrypt = require('bcrypt');
const { User, Modalidade, Instrutor, Aula, Plano } = require('../models');

async function seed() {

    // ── Usuário administrador padrão ─────────────────────────────────────────
    const admin = await User.findOne({ where: { email: 'admin@ironfit.com' } });
    if (!admin) {
        await User.create({
            name:     'Administrador',
            email:    'admin@ironfit.com',
            password: await bcrypt.hash('admin123', 10), // 10 = salt rounds
        });
        console.log('👤 Admin padrão criado: admin@ironfit.com / admin123');
    }

    // ── Se já tem modalidades, consideramos que o seed já rodou ──────────────
    if (await Modalidade.count() > 0) return;

    // ── 1. Modalidades ───────────────────────────────────────────────────────
    // bulkCreate = vários INSERTs de uma vez. Retorna os objetos já com ID.
    const [musculacao, spinning, funcional, yoga, muayThai] = await Modalidade.bulkCreate([
        { nome: 'Musculação', icone: 'ph ph-barbell',
          descricao: 'Treino de força com acompanhamento e ficha personalizada para o seu objetivo.' },
        { nome: 'Spinning',   icone: 'ph ph-bicycle',
          descricao: 'Aula de bike indoor em alta intensidade, com música e muita queima calórica.' },
        { nome: 'Funcional',  icone: 'ph ph-lightning',
          descricao: 'Circuitos com o peso do corpo para ganhar condicionamento, agilidade e equilíbrio.' },
        { nome: 'Yoga',       icone: 'ph ph-flower-lotus',
          descricao: 'Flexibilidade, respiração e foco para equilibrar corpo e mente.' },
        { nome: 'Muay Thai',  icone: 'ph ph-boxing-glove',
          descricao: 'Arte marcial tailandesa que trabalha resistência, coordenação e defesa pessoal.' },
    ]);

    // ── 2. Instrutores (cada um ligado a uma modalidade) ─────────────────────
    const [carlos, juliana, rafael, beatriz, diego] = await Instrutor.bulkCreate([
        { nome: 'Carlos Mendes',   cref: '012345-G/SC', modalidade_id: musculacao.id,
          bio: 'Especialista em hipertrofia e treinamento de força há 10 anos.' },
        { nome: 'Juliana Ribeiro', cref: '023456-G/SC', modalidade_id: spinning.id,
          bio: 'Instrutora certificada de ciclismo indoor, energia lá em cima.' },
        { nome: 'Rafael Souza',    cref: '034567-G/SC', modalidade_id: funcional.id,
          bio: 'Pós-graduado em treinamento funcional e preparação física.' },
        { nome: 'Beatriz Lima',    cref: '045678-G/SC', modalidade_id: yoga.id,
          bio: 'Professora de Hatha e Vinyasa Yoga, apaixonada por mobilidade.' },
        { nome: 'Diego Ferreira',  cref: '056789-G/SC', modalidade_id: muayThai.id,
          bio: 'Faixa preta (Kruang preta) e ex-atleta de competições estaduais.' },
    ]);

    // ── 3. Aulas (ligam modalidade + instrutor) ──────────────────────────────
    await Aula.bulkCreate([
        { dia_semana: 'Segunda', horario_inicio: '07:00', horario_fim: '07:50', vagas: 20, modalidade_id: spinning.id,  instrutor_id: juliana.id },
        { dia_semana: 'Segunda', horario_inicio: '18:30', horario_fim: '19:30', vagas: 15, modalidade_id: funcional.id, instrutor_id: rafael.id },
        { dia_semana: 'Terça',   horario_inicio: '08:00', horario_fim: '09:00', vagas: 12, modalidade_id: yoga.id,      instrutor_id: beatriz.id },
        { dia_semana: 'Terça',   horario_inicio: '19:00', horario_fim: '20:30', vagas: 16, modalidade_id: muayThai.id,  instrutor_id: diego.id },
        { dia_semana: 'Quarta',  horario_inicio: '07:00', horario_fim: '07:50', vagas: 20, modalidade_id: spinning.id,  instrutor_id: juliana.id },
        { dia_semana: 'Quarta',  horario_inicio: '18:00', horario_fim: '19:00', vagas: 10, modalidade_id: musculacao.id, instrutor_id: carlos.id },
        { dia_semana: 'Quinta',  horario_inicio: '08:00', horario_fim: '09:00', vagas: 12, modalidade_id: yoga.id,      instrutor_id: beatriz.id },
        { dia_semana: 'Quinta',  horario_inicio: '19:00', horario_fim: '20:30', vagas: 16, modalidade_id: muayThai.id,  instrutor_id: diego.id },
        { dia_semana: 'Sexta',   horario_inicio: '18:30', horario_fim: '19:30', vagas: 15, modalidade_id: funcional.id, instrutor_id: rafael.id },
        { dia_semana: 'Sábado',  horario_inicio: '09:00', horario_fim: '10:00', vagas: 25, modalidade_id: spinning.id,  instrutor_id: juliana.id },
    ]);

    // ── 4. Planos ────────────────────────────────────────────────────────────
    await Plano.bulkCreate([
        { nome: 'Mensal',     preco: 129.90, duracao_meses: 1,  destaque: false,
          descricao: 'Musculação liberada, sem fidelidade. Ideal para começar.' },
        { nome: 'Trimestral', preco: 109.90, duracao_meses: 3,  destaque: true,
          descricao: 'Musculação + todas as aulas coletivas e avaliação física.' },
        { nome: 'Anual',      preco: 89.90,  duracao_meses: 12, destaque: false,
          descricao: 'Acesso total, avaliação a cada 3 meses e 1 mês de personal grátis.' },
    ]);

    console.log('🌱 Dados de teste inseridos (modalidades, instrutores, aulas e planos).');
}

module.exports = seed;
