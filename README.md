# 💻 Portfólio Profissional e Painel Administrativo (Web)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Firestore](https://img.shields.io/badge/Cloud_Firestore-039BE5?style=for-the-badge&logo=firebase&logoColor=white)

---

## 📌 Visão Geral do Projeto

Este repositório contém o desenvolvimento de um **Portfólio Profissional com Painel Administrativo Integrado ao Firebase**, criado para apresentar projetos, habilidades e serviços na área de tecnologia e desenvolvimento web.

O objetivo principal é construir uma presença profissional na internet, combinando uma interface pública responsiva com um sistema administrativo próprio para gerenciamento de conteúdo e atendimento de solicitações.

A aplicação utiliza **JavaScript e Firebase** para conectar o site a uma estrutura de armazenamento em nuvem, permitindo gerenciar projetos e acompanhar contatos enviados por potenciais clientes.

---

## 📸 Visualização do Projeto

### 🌐 Página Pública — Portfólio

*Interface destinada à apresentação profissional, divulgação de serviços e exposição de projetos desenvolvidos.*

![Portfólio](assets/images/advocacia.png)

### 🔐 Painel Administrativo

*Área restrita para gerenciamento dos projetos publicados e acompanhamento das solicitações recebidas pelo formulário de contato.*

> Capturas de tela do painel administrativo serão adicionadas após a publicação do projeto.

---

## ⚙️ Funcionalidades Desenvolvidas

### 1. Site Público

- Apresentação profissional e informações de contato.
- Exibição de projetos e serviços.
- Formulário para solicitação de orçamento.
- Validação dos campos antes do envio.
- Feedback visual de sucesso ou erro.
- Layout responsivo para diferentes dispositivos.
- Animações e interações com JavaScript.

### 2. Painel Administrativo

- Autenticação de administrador utilizando Firebase Authentication.
- Cadastro de novos projetos.
- Edição de informações dos projetos.
- Exclusão permanente de projetos.
- Listagem e gerenciamento de projetos cadastrados.
- Visualização das solicitações recebidas.
- Atualização do status de atendimento.
- Integração com o banco de dados em tempo real.

---

## 🏗️ Arquitetura e Integração com Firebase

O projeto utiliza uma arquitetura baseada em **Frontend JavaScript + Firebase**, separando a interface pública do ambiente administrativo.

O Cloud Firestore funciona como banco de dados NoSQL, armazenando as informações dos projetos e as solicitações enviadas pelos visitantes.

### Estrutura de Dados

**1. `projetos` (Coleção de Projetos)**

Responsável pelo armazenamento das informações dos projetos gerenciados pelo painel administrativo.

Operações implementadas:
- Cadastro de projetos.
- Consulta de projetos pelo administrador.
- Atualização de informações.
- Exclusão de registros.

**2. `solicitacoes` (Coleção de Solicitações)**

Responsável por armazenar os contatos enviados através do formulário público.

Principais informações:
- `name`: nome do solicitante.
- `email`: endereço de e-mail.
- `phone`: telefone ou WhatsApp.
- `service`: serviço desejado.
- `message`: descrição da solicitação.
- `status`: situação do atendimento.
- `createdAt`: data de criação do registro.

### 🔐 Segurança e Controle de Acesso

A segurança dos dados é implementada por meio das regras do Cloud Firestore e da autenticação do Firebase.

- Acesso administrativo restrito a um UID autorizado.
- Leitura e gerenciamento de projetos exclusivos do administrador.
- Envio público de solicitações com validação de campos.
- Consultas e exclusões de solicitações restritas ao administrador.
- Atualização de status protegida por regras específicas.

---

## 💻 Tecnologias e Ferramentas Utilizadas

| Tecnologia | Aplicação no Projeto |
|---|---|
| HTML5 | Estrutura das páginas e formulários |
| CSS3 | Identidade visual e estilização |
| JavaScript | Lógica da aplicação e interatividade |
| Firebase Authentication | Autenticação administrativa |
| Cloud Firestore | Persistência e gerenciamento de dados |
| Git | Controle de versão |
| GitHub | Repositório e versionamento remoto |
| GitHub Pages | Hospedagem planejada do site |

---

## 📁 Estrutura do Projeto

```text
portfolio-matheus/
│
├── admin/
│   ├── admin.css
│   ├── admin.js
│   └── painel.html
│
├── assets/
│   └── images/
│       └── advocacia.png
│
├── css/
│   ├── responsive.css
│   └── style.css
│
├── js/
│   ├── animations.js
│   ├── firebase.js
│   └── main.js
│
├── .gitignore
├── index.html
└── README.md
```

---

## 🛠️ Como Executar o Projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/MatheusFernandesCarillo/portfolio-matheus.git
```

### 2. Acessar a pasta

```bash
cd portfolio-matheus
```

### 3. Executar localmente

Abra a pasta no Visual Studio Code e utilize a extensão **Live Server** para iniciar a aplicação em um servidor local.

### 4. Configuração do Firebase

Para executar a aplicação com seus próprios dados:

- Crie um projeto no Firebase.
- Configure o Firebase Authentication.
- Crie o banco de dados Cloud Firestore.
- Configure as credenciais da aplicação em `js/firebase.js`.
- Configure as regras de segurança do Firestore.
- Cadastre o usuário administrador autorizado.

---

## 🚀 Publicação

O projeto utiliza o GitHub para versionamento e está sendo preparado para publicação através do **GitHub Pages**.

A integração com Firebase permite manter a autenticação administrativa e o armazenamento dos dados independentemente da hospedagem do frontend.

---

## 👤 Autor

Desenvolvido por **Matheus Fernandes Carillo**.

💼 [LinkedIn](https://www.linkedin.com/in/matheus-fernandes-carillo-899050188/) | 🐙 [GitHub](https://github.com/MatheusFernandesCarillo)

---

*Desenvolvido por Matheus Fernandes Carillo.*
