# Minhas Assinaturas

Aplicação web para controle de assinaturas recorrentes (streaming, saúde, produtividade, etc.) desenvolvida com **React**, **TypeScript** e **AWS** (Cognito + DynamoDB), permitindo cadastrar, editar, excluir e visualizar o gasto mensal com cada serviço.

---

## Funcionalidades

- ✅ Cadastro e login de usuários via AWS Cognito
- ➕ Adicionar assinaturas com nome, preço, ciclo de cobrança e categoria
- ✏️ Editar preço e data de início de uma assinatura
- ❌ Excluir assinatura com modal de confirmação
- 📅 Cálculo automático da próxima data de cobrança, com destaque visual de urgência (vermelho/amarelo) conforme o prazo se aproxima
- 📊 Tela de resumo com gasto mensal total, projeção anual, gasto por categoria e ranking das cobranças mais caras
- 🔔 Notificações via toast (sucesso ao criar/excluir, erros de validação e da AWS)
- ✅ Validação de formulários (preço, nome e data) antes de enviar para a AWS
- 📱 Interface responsiva, com navegação inferior estilo app mobile

---

## Tecnologias Utilizadas

- React 19
- TypeScript
- Vite
- TailwindCSS
- React Router
- AWS Amplify (Auth)
- AWS Cognito (User Pool + Identity Pool)
- AWS DynamoDB
- React Toastify
- Vitest

---

## Instalação

Clone o repositório:

```bash
git clone https://github.com/juliocesarnf/minhas-assinaturas.git
```

Entre na pasta do projeto:

```bash
cd minhas-assinaturas
```

Instale as dependências:

```bash
npm install
```

Configure as variáveis de ambiente:

```bash
cp .env.example .env.local
```

Preencha o `.env.local` com os dados do seu User Pool, Identity Pool e tabela do DynamoDB:

```
VITE_AWS_REGION=
VITE_COGNITO_USER_POOL_ID=
VITE_COGNITO_CLIENT_ID=
VITE_COGNITO_IDENTITY_POOL_ID=
VITE_DYNAMODB_TABLE=Subscriptions
```

Execute o projeto:

```bash
npm run dev
```

---

## 🧠 Como Funciona

### 🔐 Autenticação

Login e cadastro são feitos via **AWS Cognito**. O cadastro exige confirmação por código enviado ao e-mail. Rotas de assinaturas ficam atrás de um layout protegido (`ProtectedLayout`), que redireciona para `/login` caso o usuário não esteja autenticado.

---

### 📋 Assinaturas

Cada assinatura tem nome, preço, ciclo de cobrança (semanal, mensal, trimestral ou anual), categoria e data de início. A partir da data de início, o app avança ciclo a ciclo até encontrar a próxima cobrança futura, e destaca o card com uma borda:

- 🔴 Vermelha: cobrança hoje ou amanhã
- 🟡 Amarela: cobrança em até 3 dias
- ⚪ Neutra: sem urgência

Clicar em um card abre o modal de edição (preço e data de início); o botão de lixeira abre a confirmação de exclusão.

---

### 📊 Resumo

Reúne o gasto mensal equivalente de todas as assinaturas (normalizando ciclos diferentes para uma base mensal), a projeção anual, o gasto agrupado por categoria e a lista das cobranças mais caras.

---

### 🔔 Notificações

Erros de formulário e da AWS ficam visíveis até o usuário fechar ou trocar de tela (não desaparecem sozinhos). Ações concluídas com sucesso — criar ou excluir uma assinatura — mostram um toast com tempo (verde para criação, vermelho para exclusão) que fecha automaticamente.

---

## 💾 Persistência de Dados

As assinaturas são salvas no **DynamoDB**, usando o `identityId` do Cognito Identity Pool como partition key — cada usuário só acessa seus próprios dados, com credenciais temporárias obtidas via `fetchAuthSession()` (sem chaves de acesso fixas no cliente).

---

## 🧪 Testes

A lógica de negócio é coberta por testes unitários com **Vitest**, sem depender da AWS:

```bash
npm test
```

- Cálculo de próxima cobrança, dias restantes e faixas de urgência (`src/__tests__/billing.test.ts`)
- Soma total, média e agrupamento por categoria (`src/__tests__/stats.test.ts`)
- Formatação monetária (`src/__tests__/currency.test.ts`)

---

## Estrutura do Projeto

```
src/
│
├── App.tsx
├── main.tsx
├── index.css
│
├── components/
│   ├── BottomNav.tsx
│   ├── ConfirmDialog.tsx
│   ├── EditSubscriptionModal.tsx
│   ├── ProtectedLayout.tsx
│   ├── Spinner.tsx
│   └── TopBar.tsx
│
├── context/
│   └── AuthContext.tsx
│
├── lib/
│   ├── amplify-config.ts
│   ├── billing.ts
│   ├── currency.ts
│   ├── dynamoClient.ts
│   ├── errors.ts
│   ├── notifications.ts
│   ├── stats.ts
│   └── subscriptions.ts
│
├── pages/
│   ├── AddSubscriptionPage.tsx
│   ├── LoginPage.tsx
│   ├── ResumoPage.tsx
│   ├── SignupPage.tsx
│   └── SubscriptionsPage.tsx
│
├── types/
│   └── subscription.ts
│
└── __tests__/
    ├── billing.test.ts
    ├── currency.test.ts
    ├── fixtures.ts
    └── stats.test.ts
```

---

## Scripts Disponíveis

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm test
npm run test:watch
```

---

## 📊 Funcionalidades

| Funcionalidade | Status |
|---------------|--------|
| Autenticação (Cognito) | ✅ |
| Adicionar assinatura | ✅ |
| Editar assinatura | ✅ |
| Excluir assinatura | ✅ |
| Alerta visual de urgência | ✅ |
| Resumo por categoria | ✅ |
| Notificações (toast) | ✅ |
| Validação de formulários | ✅ |
| Testes unitários | ✅ |
| Responsividade | ✅ |

---


## Autor

Julio Cesar Martins de Souza - julio2001nf@gmail.com

Link do Projeto: https://github.com/juliocesarnf/minhas-assinaturas
