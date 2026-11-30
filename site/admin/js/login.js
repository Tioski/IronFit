/**
 * ============================================================================
 * ADMIN — LOGIN (login.js)
 * ============================================================================
 * Fluxo:
 *   1. Usuário preenche e-mail e senha e envia o formulário
 *   2. Fazemos POST /login com fetch(), mandando os dados em JSON
 *   3. Se der certo (200), a API devolve { user, token }
 *   4. Guardamos o token e o nome no localStorage
 *   5. Redirecionamos para o dashboard.html
 *   6. Se der erro (401, 400...), mostramos a mensagem que a API mandou
 * ============================================================================
 */

const API_URL = 'http://localhost:3000';

// Se já está logado, vai direto para o painel
if (localStorage.getItem('adminToken')) {
    window.location.href = 'dashboard.html';
}

const form     = document.getElementById('login-form');
const errorMsg = document.getElementById('error-msg');
const btn      = document.getElementById('btn-entrar');

form.addEventListener('submit', async (e) => {
    e.preventDefault(); // impede o formulário de recarregar a página

    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    errorMsg.style.display = 'none';
    btn.disabled = true;

    try {
        const resposta = await fetch(`${API_URL}/login`, {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' }, // avisa a API que o corpo é JSON
            body:    JSON.stringify({ email, password }),     // objeto JS → texto JSON
        });

        const dados = await resposta.json();

        // resposta.ok é false para status 4xx e 5xx
        if (!resposta.ok) {
            throw new Error(dados.error || 'Falha no login.');
        }

        localStorage.setItem('adminToken', dados.token);
        localStorage.setItem('adminName', dados.user.name);

        window.location.href = 'dashboard.html';

    } catch (err) {
        // Se a API estiver desligada, o fetch lança "Failed to fetch"
        errorMsg.textContent   = err.message === 'Failed to fetch'
            ? 'Não foi possível conectar à API. Ela está rodando?'
            : err.message;
        errorMsg.style.display = 'block';
    } finally {
        btn.disabled = false;
    }
});
