/**
 * ============================================================================
 * ADMIN — DASHBOARD (dashboard.js)
 * ============================================================================
 * Script do painel administrativo. Organização:
 *
 *   1. Autenticação (token) e função api() com fetch()
 *   2. Utilidades: toast, navegação entre painéis, logout
 *   3. CRUD de Modalidades
 *   4. CRUD de Instrutores
 *   5. CRUD de Aulas
 *   6. CRUD de Planos
 *   7. Inicialização
 *
 * Padrão de cada CRUD:
 *   carregarX()  → GET    /x       preenche a tabela
 *   submit form  → POST   /x       (novo)  ou  PUT /x/:id (editando)
 *   editarX(id)  → GET    /x/:id   preenche o formulário para edição
 *   excluirX(id) → DELETE /x/:id
 * ============================================================================
 */

const API_URL = 'http://localhost:3000';


/* =========================================================================
   1. AUTENTICAÇÃO + FUNÇÃO api()
   ========================================================================= */

// Sem token salvo = não fez login → volta para a tela de login
const token = localStorage.getItem('adminToken');
if (!token) {
    window.location.href = 'index.html';
}

document.getElementById('nome-usuario').textContent = localStorage.getItem('adminName') || 'Administrador';

/**
 * api — função central que faz TODAS as requisições do painel com fetch().
 *
 * @param {string} caminho - ex: '/modalidades' ou '/modalidades/3'
 * @param {string} metodo  - 'GET', 'POST', 'PUT' ou 'DELETE'
 * @param {object} dados   - objeto enviado no corpo (POST/PUT)
 *
 * - Envia o token no header Authorization (exigido pelo authMiddleware)
 * - Converte o objeto para JSON
 * - Se a API responder erro (400, 404, 500), lança um Error com a mensagem
 * - Se responder 401 (token expirado), desloga o usuário
 */
async function api(caminho, metodo = 'GET', dados = null) {
    const opcoes = {
        method:  metodo,
        headers: {
            'Content-Type':  'application/json',
            'Authorization': `Bearer ${token}`,
        },
    };

    if (dados) {
        opcoes.body = JSON.stringify(dados);
    }

    const resposta = await fetch(`${API_URL}${caminho}`, opcoes);
    const corpo    = await resposta.json();

    if (resposta.status === 401) {
        logout();
        throw new Error('Sessão expirada. Faça login novamente.');
    }

    if (!resposta.ok) {
        throw new Error(corpo.error || `Erro ${resposta.status}`);
    }

    return corpo;
}

/** escaparHTML — evita que textos do banco virem HTML (proteção contra XSS) */
function escaparHTML(texto) {
    const div = document.createElement('div');
    div.textContent = texto ?? '';
    return div.innerHTML;
}


/* =========================================================================
   2. UTILIDADES
   ========================================================================= */

/** toast — mostra uma notificação no canto da tela por 3 segundos */
let timerToast;
function toast(mensagem, tipo = 'sucesso') {
    const el = document.getElementById('toast');
    el.textContent = mensagem;
    el.className   = `toast ${tipo} show`;
    clearTimeout(timerToast);
    timerToast = setTimeout(() => el.classList.remove('show'), 3000);
}

/** logout — apaga o token e volta para o login */
function logout() {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminName');
    window.location.href = 'index.html';
}

const TITULOS = {
    modalidades: 'Modalidades',
    instrutores: 'Instrutores',
    aulas:       'Grade de aulas',
    planos:      'Planos',
};

/** showPanel — mostra um painel e esconde os outros */
function showPanel(nome) {
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('active'));

    document.getElementById(`panel-${nome}`).classList.add('active');
    document.getElementById(`menu-${nome}`).classList.add('active');
    document.getElementById('titulo-painel').textContent = TITULOS[nome];
}

/**
 * modoEdicao — alterna o formulário entre "novo" e "editando".
 * @param {string}  prefixo  - prefixo dos ids dos campos (mod, ins, aula, plano)
 * @param {string}  painel   - nome do painel (modalidades, instrutores...)
 * @param {string}  entidade - nome usado no título (ex: 'modalidade')
 * @param {boolean} editando - true = modo edição | false = modo cadastro
 */
function modoEdicao(prefixo, painel, entidade, editando) {
    const titulo = document.getElementById(`form-${painel}-titulo`);

    // Guarda o título original ("Nova modalidade") para restaurar depois
    if (!titulo.dataset.original) titulo.dataset.original = titulo.textContent;

    titulo.innerHTML = editando
        ? `Editar ${entidade} <span class="modo">EDITANDO</span>`
        : titulo.dataset.original;
    document.getElementById(`${prefixo}-btn`).innerHTML = editando
        ? '<i class="ph ph-floppy-disk"></i> Salvar alterações'
        : '<i class="ph ph-plus"></i> Adicionar';
    document.getElementById(`${prefixo}-cancelar`).hidden = !editando;

    if (editando) window.scrollTo({ top: 0, behavior: 'smooth' });
}

/** botoesAcao — HTML dos botões Editar/Excluir de uma linha da tabela */
function botoesAcao(funcEditar, funcExcluir, id) {
    return `
        <div class="acoes">
            <button class="btn btn-sm btn-editar" onclick="${funcEditar}(${id})"><i class="ph ph-pencil-simple"></i> Editar</button>
            <button class="btn btn-sm btn-excluir" onclick="${funcExcluir}(${id})"><i class="ph ph-trash"></i> Excluir</button>
        </div>
    `;
}

/**
 * preencherSelect — select dinâmico: cria uma <option> para cada item da lista.
 * Mantém a opção que já estava selecionada (útil ao recarregar).
 */
function preencherSelect(idSelect, lista, textoPadrao) {
    const select  = document.getElementById(idSelect);
    const atual   = select.value;
    select.innerHTML = `<option value="">${textoPadrao}</option>` +
        lista.map(item => `<option value="${item.id}">${escaparHTML(item.nome)}</option>`).join('');
    select.value = atual;
}


/* =========================================================================
   3. CRUD — MODALIDADES
   ========================================================================= */

async function carregarModalidades() {
    try {
        const modalidades = await api('/modalidades');

        document.getElementById('total-modalidades').textContent = modalidades.length;

        document.getElementById('tbody-modalidades').innerHTML = modalidades.length === 0
            ? '<tr><td colspan="5" class="muted">Nenhuma modalidade cadastrada.</td></tr>'
            : modalidades.map(m => `
                <tr>
                    <td>${m.id}</td>
                    <td><i class="${escaparHTML(m.icone)}" style="font-size:1.4rem"></i></td>
                    <td><strong>${escaparHTML(m.nome)}</strong></td>
                    <td class="muted">${escaparHTML(m.descricao)}</td>
                    <td>${botoesAcao('editarModalidade', 'excluirModalidade', m.id)}</td>
                </tr>
            `).join('');

        // As modalidades também alimentam os selects de Instrutores e Aulas
        preencherSelect('ins-modalidade',  modalidades, 'Selecione...');
        preencherSelect('aula-modalidade', modalidades, 'Selecione...');

    } catch (err) {
        toast(err.message, 'erro');
    }
}

document.getElementById('form-modalidades').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id    = document.getElementById('mod-id').value;
    const dados = {
        nome:      document.getElementById('mod-nome').value.trim(),
        icone:     document.getElementById('mod-icone').value.trim(),
        descricao: document.getElementById('mod-descricao').value.trim(),
    };

    try {
        // Tem id no campo oculto? Então é edição (PUT). Senão, cadastro (POST).
        if (id) {
            await api(`/modalidades/${id}`, 'PUT', dados);
            toast('Modalidade atualizada!');
        } else {
            await api('/modalidades', 'POST', dados);
            toast('Modalidade cadastrada!');
        }
        cancelarModalidade();
        carregarModalidades();
    } catch (err) {
        toast(err.message, 'erro');
    }
});

async function editarModalidade(id) {
    try {
        const m = await api(`/modalidades/${id}`); // GET por ID
        document.getElementById('mod-id').value        = m.id;
        document.getElementById('mod-nome').value      = m.nome;
        document.getElementById('mod-icone').value     = m.icone;
        document.getElementById('mod-descricao').value = m.descricao;
        modoEdicao('mod', 'modalidades', 'modalidade', true);
    } catch (err) {
        toast(err.message, 'erro');
    }
}

function cancelarModalidade() {
    document.getElementById('form-modalidades').reset();
    document.getElementById('mod-id').value = '';
    modoEdicao('mod', 'modalidades', 'modalidade', false);
}

async function excluirModalidade(id) {
    if (!confirm('Tem certeza que deseja excluir esta modalidade?')) return;
    try {
        await api(`/modalidades/${id}`, 'DELETE');
        toast('Modalidade excluída!');
        carregarModalidades();
    } catch (err) {
        toast(err.message, 'erro'); // ex: "possui aulas vinculadas" (400)
    }
}


/* =========================================================================
   4. CRUD — INSTRUTORES
   ========================================================================= */

async function carregarInstrutores() {
    try {
        const instrutores = await api('/instrutores');

        document.getElementById('total-instrutores').textContent = instrutores.length;

        document.getElementById('tbody-instrutores').innerHTML = instrutores.length === 0
            ? '<tr><td colspan="5" class="muted">Nenhum instrutor cadastrado.</td></tr>'
            : instrutores.map(i => `
                <tr>
                    <td>${i.id}</td>
                    <td><strong>${escaparHTML(i.nome)}</strong></td>
                    <td class="muted">${escaparHTML(i.cref)}</td>
                    <td><span class="chip"><i class="${escaparHTML(i.modalidade.icone)}"></i> ${escaparHTML(i.modalidade.nome)}</span></td>
                    <td>${botoesAcao('editarInstrutor', 'excluirInstrutor', i.id)}</td>
                </tr>
            `).join('');

        // Instrutores alimentam o select do formulário de Aulas
        preencherSelect('aula-instrutor', instrutores, 'Selecione...');

    } catch (err) {
        toast(err.message, 'erro');
    }
}

document.getElementById('form-instrutores').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id    = document.getElementById('ins-id').value;
    const dados = {
        nome:          document.getElementById('ins-nome').value.trim(),
        cref:          document.getElementById('ins-cref').value.trim(),
        modalidade_id: Number(document.getElementById('ins-modalidade').value),
        bio:           document.getElementById('ins-bio').value.trim(),
    };

    try {
        if (id) {
            await api(`/instrutores/${id}`, 'PUT', dados);
            toast('Instrutor atualizado!');
        } else {
            await api('/instrutores', 'POST', dados);
            toast('Instrutor cadastrado!');
        }
        cancelarInstrutor();
        carregarInstrutores();
    } catch (err) {
        toast(err.message, 'erro');
    }
});

async function editarInstrutor(id) {
    try {
        const i = await api(`/instrutores/${id}`);
        document.getElementById('ins-id').value         = i.id;
        document.getElementById('ins-nome').value       = i.nome;
        document.getElementById('ins-cref').value       = i.cref;
        document.getElementById('ins-modalidade').value = i.modalidade_id;
        document.getElementById('ins-bio').value        = i.bio || '';
        modoEdicao('ins', 'instrutores', 'instrutor', true);
    } catch (err) {
        toast(err.message, 'erro');
    }
}

function cancelarInstrutor() {
    document.getElementById('form-instrutores').reset();
    document.getElementById('ins-id').value = '';
    modoEdicao('ins', 'instrutores', 'instrutor', false);
}

async function excluirInstrutor(id) {
    if (!confirm('Tem certeza que deseja excluir este instrutor?')) return;
    try {
        await api(`/instrutores/${id}`, 'DELETE');
        toast('Instrutor excluído!');
        carregarInstrutores();
    } catch (err) {
        toast(err.message, 'erro');
    }
}


/* =========================================================================
   5. CRUD — AULAS
   ========================================================================= */

async function carregarAulas() {
    try {
        const aulas = await api('/aulas');

        document.getElementById('total-aulas').textContent = aulas.length;

        document.getElementById('tbody-aulas').innerHTML = aulas.length === 0
            ? '<tr><td colspan="7" class="muted">Nenhuma aula cadastrada.</td></tr>'
            : aulas.map(a => `
                <tr>
                    <td>${a.id}</td>
                    <td><strong>${a.dia_semana}</strong></td>
                    <td>${a.horario_inicio} – ${a.horario_fim}</td>
                    <td><span class="chip"><i class="${escaparHTML(a.modalidade.icone)}"></i> ${escaparHTML(a.modalidade.nome)}</span></td>
                    <td>${escaparHTML(a.instrutor.nome)}</td>
                    <td>${a.vagas}</td>
                    <td>${botoesAcao('editarAula', 'excluirAula', a.id)}</td>
                </tr>
            `).join('');

    } catch (err) {
        toast(err.message, 'erro');
    }
}

document.getElementById('form-aulas').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id    = document.getElementById('aula-id').value;
    const dados = {
        modalidade_id:  Number(document.getElementById('aula-modalidade').value),
        instrutor_id:   Number(document.getElementById('aula-instrutor').value),
        dia_semana:     document.getElementById('aula-dia').value,
        horario_inicio: document.getElementById('aula-inicio').value,
        horario_fim:    document.getElementById('aula-fim').value,
        vagas:          Number(document.getElementById('aula-vagas').value),
    };

    try {
        if (id) {
            await api(`/aulas/${id}`, 'PUT', dados);
            toast('Aula atualizada!');
        } else {
            await api('/aulas', 'POST', dados);
            toast('Aula cadastrada!');
        }
        cancelarAula();
        carregarAulas();
    } catch (err) {
        toast(err.message, 'erro'); // ex: "O horário de término deve ser depois do início."
    }
});

async function editarAula(id) {
    try {
        const a = await api(`/aulas/${id}`);
        document.getElementById('aula-id').value         = a.id;
        document.getElementById('aula-modalidade').value = a.modalidade_id;
        document.getElementById('aula-instrutor').value  = a.instrutor_id;
        document.getElementById('aula-dia').value        = a.dia_semana;
        document.getElementById('aula-inicio').value     = a.horario_inicio;
        document.getElementById('aula-fim').value        = a.horario_fim;
        document.getElementById('aula-vagas').value      = a.vagas;
        modoEdicao('aula', 'aulas', 'aula', true);
    } catch (err) {
        toast(err.message, 'erro');
    }
}

function cancelarAula() {
    document.getElementById('form-aulas').reset();
    document.getElementById('aula-id').value = '';
    modoEdicao('aula', 'aulas', 'aula', false);
}

async function excluirAula(id) {
    if (!confirm('Tem certeza que deseja excluir esta aula?')) return;
    try {
        await api(`/aulas/${id}`, 'DELETE');
        toast('Aula excluída!');
        carregarAulas();
    } catch (err) {
        toast(err.message, 'erro');
    }
}


/* =========================================================================
   6. CRUD — PLANOS
   ========================================================================= */

async function carregarPlanos() {
    try {
        const planos = await api('/planos');

        document.getElementById('total-planos').textContent = planos.length;

        document.getElementById('tbody-planos').innerHTML = planos.length === 0
            ? '<tr><td colspan="6" class="muted">Nenhum plano cadastrado.</td></tr>'
            : planos.map(p => `
                <tr>
                    <td>${p.id}</td>
                    <td><strong>${escaparHTML(p.nome)}</strong></td>
                    <td>${Number(p.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                    <td>${p.duracao_meses} ${p.duracao_meses === 1 ? 'mês' : 'meses'}</td>
                    <td>${p.destaque ? '<span class="chip chip-verde">Mais popular</span>' : '<span class="muted">—</span>'}</td>
                    <td>${botoesAcao('editarPlano', 'excluirPlano', p.id)}</td>
                </tr>
            `).join('');

    } catch (err) {
        toast(err.message, 'erro');
    }
}

document.getElementById('form-planos').addEventListener('submit', async (e) => {
    e.preventDefault();

    const id    = document.getElementById('plano-id').value;
    const dados = {
        nome:          document.getElementById('plano-nome').value.trim(),
        preco:         Number(document.getElementById('plano-preco').value),
        duracao_meses: Number(document.getElementById('plano-duracao').value),
        descricao:     document.getElementById('plano-descricao').value.trim(),
        destaque:      document.getElementById('plano-destaque').checked,
    };

    try {
        if (id) {
            await api(`/planos/${id}`, 'PUT', dados);
            toast('Plano atualizado!');
        } else {
            await api('/planos', 'POST', dados);
            toast('Plano cadastrado!');
        }
        cancelarPlano();
        carregarPlanos();
    } catch (err) {
        toast(err.message, 'erro');
    }
});

async function editarPlano(id) {
    try {
        const p = await api(`/planos/${id}`);
        document.getElementById('plano-id').value        = p.id;
        document.getElementById('plano-nome').value      = p.nome;
        document.getElementById('plano-preco').value     = Number(p.preco);
        document.getElementById('plano-duracao').value   = p.duracao_meses;
        document.getElementById('plano-descricao').value = p.descricao;
        document.getElementById('plano-destaque').checked = p.destaque;
        modoEdicao('plano', 'planos', 'plano', true);
    } catch (err) {
        toast(err.message, 'erro');
    }
}

function cancelarPlano() {
    document.getElementById('form-planos').reset();
    document.getElementById('plano-id').value = '';
    modoEdicao('plano', 'planos', 'plano', false);
}

async function excluirPlano(id) {
    if (!confirm('Tem certeza que deseja excluir este plano?')) return;
    try {
        await api(`/planos/${id}`, 'DELETE');
        toast('Plano excluído!');
        carregarPlanos();
    } catch (err) {
        toast(err.message, 'erro');
    }
}


/* =========================================================================
   7. INICIALIZAÇÃO — carrega tudo (tabelas, selects e totais)
   ========================================================================= */
if (token) {
    carregarModalidades();
    carregarInstrutores();
    carregarAulas();
    carregarPlanos();
}
