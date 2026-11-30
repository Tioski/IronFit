/*=============================================================================
  IRONFIT — SCRIPT DO SITE PÚBLICO (script.js)
  =============================================================================
  Organização:
    1. Menu mobile
    2. Funções auxiliares (buscarDados, escaparHTML, iniciais)
    3. Seção dinâmica: Modalidades   → GET /modalidades  (+ preenche o select)
    4. Seção dinâmica: Grade         → GET /aulas?modalidade_id=
    5. Seção dinâmica: Equipe        → GET /instrutores
    6. Seção dinâmica: Planos        → GET /planos

  Todas as requisições usam fetch() com async/await.
  O HTML já tem os containers vazios; aqui preenchemos com os dados da API.
=============================================================================*/

const API_URL = 'http://localhost:3000';

const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];


/* =========================================================================
   1. MENU MOBILE
   ========================================================================= */
const nav     = document.getElementById('nav');
const menuBtn = document.getElementById('menu-btn');

menuBtn.addEventListener('click', () => {
    nav.classList.toggle('active');
    const icone = menuBtn.querySelector('i');
    icone.className = nav.classList.contains('active') ? 'ph ph-x' : 'ph ph-list';
});

// Fecha o menu ao clicar em um link
nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        nav.classList.remove('active');
        menuBtn.querySelector('i').className = 'ph ph-list';
    });
});


/* =========================================================================
   2. FUNÇÕES AUXILIARES
   ========================================================================= */

/**
 * buscarDados — faz um GET na API e devolve o JSON.
 * fetch() retorna uma Promise com a resposta; resposta.json() converte o corpo.
 * resposta.ok é true quando o status está entre 200 e 299.
 */
async function buscarDados(caminho) {
    const resposta = await fetch(`${API_URL}${caminho}`);
    if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status} ao buscar ${caminho}`);
    }
    return resposta.json();
}

/**
 * escaparHTML — evita que um texto vindo do banco seja interpretado como HTML
 * (proteção básica contra XSS ao usar innerHTML).
 */
function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}

/** iniciais — "Carlos Mendes" → "CM" (usado no avatar do instrutor) */
function iniciais(nome) {
    return nome.split(' ').filter(Boolean).slice(0, 2).map(p => p[0]).join('').toUpperCase();
}

/** formatarMoeda — 109.9 → "R$ 109,90" */
function formatarMoeda(valor) {
    return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** mostrarErro — mensagem amigável no container se a API estiver fora do ar */
function mostrarErro(container, err) {
    container.innerHTML = '<p class="vazio">Não foi possível carregar os dados. Verifique se a API está rodando.</p>';
    console.error(err);
}


/* =========================================================================
   3. MODALIDADES — cards + opções do filtro da grade
   ========================================================================= */
async function carregarModalidades() {
    const container = document.getElementById('modalidades-container');
    const filtro    = document.getElementById('filtro-modalidade');

    try {
        const modalidades = await buscarDados('/modalidades');

        if (modalidades.length === 0) {
            container.innerHTML = '<p class="vazio">Nenhuma modalidade cadastrada ainda.</p>';
            return;
        }

        // map() transforma cada objeto em um trecho de HTML; join('') junta tudo
        container.innerHTML = modalidades.map(m => `
            <article class="card-modalidade">
                <i class="${escaparHTML(m.icone)}"></i>
                <h3>${escaparHTML(m.nome)}</h3>
                <p>${escaparHTML(m.descricao)}</p>
            </article>
        `).join('');

        // Select dinâmico: uma <option> para cada modalidade
        filtro.innerHTML = '<option value="">Todas as modalidades</option>' +
            modalidades.map(m => `<option value="${m.id}">${escaparHTML(m.nome)}</option>`).join('');

    } catch (err) {
        mostrarErro(container, err);
    }
}


/* =========================================================================
   4. GRADE DE AULAS — agrupada por dia da semana, com filtro
   ========================================================================= */
async function carregarGrade(modalidadeId = '') {
    const container = document.getElementById('grade-container');

    try {
        // Se tiver filtro, mandamos como query string: /aulas?modalidade_id=3
        const url   = modalidadeId ? `/aulas?modalidade_id=${modalidadeId}` : '/aulas';
        const aulas = await buscarDados(url);

        // Montamos uma coluna para cada dia, com as aulas daquele dia
        container.innerHTML = DIAS_SEMANA.map(dia => {
            const aulasDoDia = aulas
                .filter(a => a.dia_semana === dia)
                .sort((a, b) => a.horario_inicio.localeCompare(b.horario_inicio));

            const conteudo = aulasDoDia.length === 0
                ? '<p class="dia-vazio">Sem aulas</p>'
                : aulasDoDia.map(a => `
                    <div class="aula">
                        <div class="aula-hora">${a.horario_inicio} – ${a.horario_fim}</div>
                        <div class="aula-nome">
                            <i class="${escaparHTML(a.modalidade.icone)}"></i>
                            ${escaparHTML(a.modalidade.nome)}
                        </div>
                        <div class="aula-info">${escaparHTML(a.instrutor.nome)} · ${a.vagas} vagas</div>
                    </div>
                `).join('');

            return `
                <div class="dia">
                    <h3>${dia}</h3>
                    <div class="dia-aulas">${conteudo}</div>
                </div>
            `;
        }).join('');

    } catch (err) {
        mostrarErro(container, err);
    }
}

// Quando o usuário troca a opção do select, buscamos a grade filtrada
document.getElementById('filtro-modalidade').addEventListener('change', (e) => {
    carregarGrade(e.target.value);
});


/* =========================================================================
   5. EQUIPE — cards dos instrutores (com o nome da modalidade via JOIN)
   ========================================================================= */
async function carregarEquipe() {
    const container = document.getElementById('equipe-container');

    try {
        const instrutores = await buscarDados('/instrutores');

        if (instrutores.length === 0) {
            container.innerHTML = '<p class="vazio">Nenhum instrutor cadastrado ainda.</p>';
            return;
        }

        container.innerHTML = instrutores.map(i => `
            <article class="card-instrutor">
                <div class="instrutor-topo">
                    <div class="avatar">${escaparHTML(iniciais(i.nome))}</div>
                    <div>
                        <h3>${escaparHTML(i.nome)}</h3>
                        <span class="cref">CREF ${escaparHTML(i.cref)}</span>
                    </div>
                </div>
                <span class="badge">
                    <i class="${escaparHTML(i.modalidade.icone)}"></i> ${escaparHTML(i.modalidade.nome)}
                </span>
                <p>${escaparHTML(i.bio || '')}</p>
            </article>
        `).join('');

    } catch (err) {
        mostrarErro(container, err);
    }
}


/* =========================================================================
   6. PLANOS — cards de preço
   ========================================================================= */
async function carregarPlanos() {
    const container = document.getElementById('planos-container');

    try {
        const planos = await buscarDados('/planos');

        if (planos.length === 0) {
            container.innerHTML = '<p class="vazio">Nenhum plano cadastrado ainda.</p>';
            return;
        }

        container.innerHTML = planos.map(p => `
            <article class="card-plano ${p.destaque ? 'destaque' : ''}">
                ${p.destaque ? '<span class="selo">Mais popular</span>' : ''}
                <h3>${escaparHTML(p.nome)}</h3>
                <div class="preco">${formatarMoeda(p.preco)} <small>/mês</small></div>
                <span class="fidelidade">
                    ${p.duracao_meses === 1 ? 'Sem fidelidade' : `Fidelidade de ${p.duracao_meses} meses`}
                </span>
                <p>${escaparHTML(p.descricao)}</p>
                <a href="#contato" class="btn ${p.destaque ? 'btn-primary' : 'btn-ghost'}">Quero esse plano</a>
            </article>
        `).join('');

    } catch (err) {
        mostrarErro(container, err);
    }
}


/* =========================================================================
   INICIALIZAÇÃO — dispara as 4 requisições ao abrir a página
   ========================================================================= */
carregarModalidades();
carregarGrade();
carregarEquipe();
carregarPlanos();
