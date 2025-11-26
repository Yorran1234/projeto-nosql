# Projeto com React e Firebase

Este é um projeto de aplicativo da web full-stack com um frontend em React e um backend com Firebase Functions.

## Visão Geral

O projeto está dividido em duas partes principais:

- **`frontend`**: Uma aplicação React construída com Vite.
- **`functions`**: Funções sem servidor para a lógica de backend da aplicação.

## Ambiente de Desenvolvimento

Este projeto utiliza um ambiente de desenvolvimento baseado em Nix, definido em `.idx/dev.nix`. Isso garante uma configuração de desenvolvimento reproduzível e consistente.

## Como Usar o Sistema

Para interagir com a aplicação, siga os passos abaixo:

1.  **Acesse a Página de Entrada:**
    - Ao iniciar a aplicação, você será direcionado para a página de login/cadastro.
    - Crie uma nova conta ou faça login com uma conta existente.

2.  **Navegue pela Home:**
    - Após o login, você verá a página principal com uma lista de filmes disponíveis.

3.  **Veja os Detalhes de um Filme:**
    - Clique em um filme para ver mais informações, como sinopse, ano de lançamento, etc.

4.  **Assista a um Filme:**
    - Na página de detalhes, haverá uma opção para assistir ao filme.

5.  **Cadastre Novos Filmes:**
    - A aplicação permite que usuários autenticados adicionem novos filmes ao catálogo através da página de cadastro.

## Primeiros Passos

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão especificada em `.idx/dev.nix`)
- [Firebase CLI](https://firebase.google.com/docs/cli)

### Instalação e Configuração

1. **Clone o repositório:**
   ```bash
   git clone <https://github.com/Yorran1234/projeto-nosql>
   ```
2. **Navegue até o diretório do projeto:**
   ```bash
   cd <diretorio-do-projeto>
   ```
3. **Instale as dependências do frontend:**
   ```bash
   cd frontend
   npm install
   ```
4. **Instale as dependências do backend:**
   ```bash
   cd ../functions
   npm install
   ```
5. **Configure o Firebase:**
   - Certifique-se de estar logado na CLI do Firebase: `firebase login`
   - Configure seu projeto Firebase: `firebase use --add`

## Scripts Disponíveis

### Frontend (`/frontend`)

- `npm run dev`: Inicia o servidor de desenvolvimento.
- `npm run build`: Constrói a aplicação para produção.
- `npm run lint`: Executa o linter no código.
- `npm run preview`: Visualiza a compilação de produção.

### Backend (`/functions`)

- As funções de backend são implantadas através da CLI do Firebase.

## Implantação

Para implantar a aplicação, você pode usar a CLI do Firebase:

```bash
firebase deploy
```
Isso implantará tanto o hosting quanto as functions.
