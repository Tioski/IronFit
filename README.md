# IronFit Academia — Trabalho Avaliativo 3 (Programação Web II)

Aplicação Full Stack de uma academia: **site público** com as informações (modalidades, grade de aulas, equipe e planos) e **painel administrativo** com login para gerenciar tudo.

- **Backend:** Node.js + Express + Sequelize (MySQL) + JWT + bcrypt
- **Frontend:** HTML, CSS e JavaScript puro consumindo a API com `fetch()`

---

## Como rodar

### 1. Banco de dados
No MySQL (Workbench ou terminal):
```sql
CREATE DATABASE academia;
```
Confira usuário/senha em `api/src/config/database.js` (padrão: `root` / `info2k26`).
As **tabelas e os dados de teste são criados automaticamente** quando a API sobe.

### 2. API
```bash
cd api
npm install
npm run dev        # ou: npm start
```
Saída esperada:
```
✅ Banco de dados conectado e sincronizado.
👤 Admin padrão criado: admin@ironfit.com / admin123
🌱 Dados de teste inseridos (modalidades, instrutores, aulas e planos).
🚀 API rodando em http://localhost:3000
```

### 3. Site
Abra `site/index.html` com o **Live Server** do VS Code.
- Site público: `site/index.html`
- Painel admin: botão **"Área restrita"** → login `admin@ironfit.com` / `admin123`

---

## Estrutura

```
api/
├── index.js                  → liga o servidor, registra rotas, sync + seed
└── src/
    ├── config/database.js    → conexão Sequelize/MySQL
    ├── models/               → tabelas (User, Modalidade, Instrutor, Aula, Plano)
    │   └── index.js          → RELACIONAMENTOS (hasMany / belongsTo = FKs)
    ├── controllers/          → regras de negócio + CRUD (index, show, store, update, destroy)
    ├── routes/               → URLs de cada módulo
    ├── middlewares/auth.js   → valida o token JWT nas rotas privadas
    ├── utils/tratarErro.js   → decide 400 ou 500 nos erros
    └── database/seed.js      → carga inicial de dados de teste
site/
├── index.html / css / js/script.js       → site público (4 seções dinâmicas)
└── admin/
    ├── index.html + js/login.js          → tela de login
    └── dashboard.html + js/dashboard.js  → painel com os CRUDs
```

---

## Modelagem relacional

```
modalidades (1) ───< (N) instrutores
     │                       │
    (1)                     (1)
     └────< (N) aulas >──────┘

planos   (independente)     usuarios (login do admin)
```

| Tabela | Campos | Chaves |
|---|---|---|
| **modalidades** | id, nome, descricao, icone | PK id |
| **instrutores** | id, nome, cref, bio, modalidade_id | PK id, **FK modalidade_id → modalidades** |
| **aulas** | id, dia_semana, horario_inicio, horario_fim, vagas, modalidade_id, instrutor_id | PK id, **FK modalidade_id**, **FK instrutor_id** |
| **planos** | id, nome, preco, duracao_meses, descricao, destaque | PK id |
| **usuarios** | id, name, email, password (hash) | PK id |

`onDelete: 'RESTRICT'` + verificação no controller: não dá pra excluir uma modalidade ou um instrutor que ainda tenha aulas vinculadas (a API responde **400** explicando o motivo).

---

## Endpoints da API

GET é público (o site usa). POST/PUT/DELETE exigem o header `Authorization: Bearer <token>`.

| Método | Rota | Ação | Status |
|---|---|---|---|
| POST | `/login` | Autentica e devolve o token | 200 / 400 / 401 |
| GET | `/modalidades` | Lista | 200 |
| GET | `/modalidades/:id` | Busca uma (com instrutores) | 200 / 404 |
| POST | `/modalidades` | Cria | 201 / 400 |
| PUT | `/modalidades/:id` | Atualiza | 200 / 400 / 404 |
| DELETE | `/modalidades/:id` | Remove | 200 / 400 / 404 |
| GET/POST | `/instrutores` | Lista (com a modalidade) / Cria | 200 / 201 / 400 |
| GET/PUT/DELETE | `/instrutores/:id` | Busca / Atualiza / Remove | 200 / 400 / 404 |
| GET | `/aulas?modalidade_id=2` | Lista (filtro opcional) | 200 |
| POST | `/aulas` | Cria | 201 / 400 |
| GET/PUT/DELETE | `/aulas/:id` | Busca / Atualiza / Remove | 200 / 400 / 404 |
| GET/POST | `/planos` | Lista / Cria | 200 / 201 / 400 |
| GET/PUT/DELETE | `/planos/:id` | Busca / Atualiza / Remove | 200 / 400 / 404 |

Qualquer erro inesperado (ex.: banco fora do ar) → **500**. Rota inexistente → **404**.

---

## Seções dinâmicas do frontend (fetch)

**Site público (`js/script.js`)**
1. **Modalidades**: cards com `GET /modalidades`
2. **Grade de aulas**: colunas por dia com `GET /aulas` + **select de filtro** preenchido com as modalidades (`?modalidade_id=`)
3. **Equipe**: cards com `GET /instrutores` (mostra o nome da modalidade vindo do JOIN)
4. **Planos**: cards de preço com `GET /planos`

**Painel (`admin/js/dashboard.js`)**
- Tabelas das 4 entidades, cards de resumo com os totais
- **Selects dinâmicos**: modalidade (no form de instrutor e de aula) e instrutor (no form de aula)
- Editar → busca o registro com `GET /:id`, preenche o form e salva com `PUT`
- Função `api()` centraliza o fetch: envia o token, converte para JSON e trata erros

---

## Observação para a apresentação
O navegador sempre mostra no console uma linha vermelha "Failed to load resource" quando a API responde com erro (ex.: senha errada → 401, aula com horário inválido → 400). Isso é comportamento do Chrome, não um bug do código, e só aparece quando vocês testam um erro de propósito. Usando o sistema normalmente, o console fica limpo.
