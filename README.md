# Centerário

Aplicação web para organizar eventos, gerenciar convidados e controlar a entrada por QR Code.

## Funcionalidades

- Cadastro e autenticação de usuários.
- Criação e consulta de eventos.
- Cadastro e gerenciamento de convidados.
- Geração de convites com QR Code individual.
- Leitura de QR Code para registrar a entrada respeitando o limite do convite.

## Tecnologias

- Front-end: HTML, CSS e JavaScript.
- Back-end: Java 25, Spring Boot e Spring Data JPA.
- Banco de dados: PostgreSQL.
- Execução local do back-end e banco: Docker Compose.

## Estrutura do repositório

- `index.html`, `styles.css`, `index.css`: página inicial e estilos.
- `componente/`: componentes reutilizáveis de cabeçalho e rodapé.
- `sistema/`: telas e scripts de login, eventos, convidados, convites e scanner.
- `img/`: imagens e logos.
- `api.js`: URL base e chamadas ao back-end.
- `Backend/evento/evento/`: aplicação Spring Boot, testes e configuração Docker.

## Executar localmente

### Back-end e banco de dados

Tenha Docker Desktop instalado e execute:

```powershell
cd Backend\evento\evento
docker compose up --build
```

A API ficará disponível em `http://localhost:8080`. O PostgreSQL será publicado na porta `5432`.

Para executar os testes do back-end:

```powershell
.\mvnw.cmd test
```

Execute o comando a partir de `Backend\evento\evento`.

O `compose.yaml` contém credenciais destinadas ao desenvolvimento local. Troque-as e configure um segredo JWT seguro antes de usar em qualquer ambiente compartilhado ou de produção.

### Front-end

Publique os arquivos da raiz em um servidor estático, como o GitHub Pages, ou use uma extensão de servidor local no VS Code. O scanner precisa de um contexto seguro (`HTTPS` ou `localhost`) para acessar a câmera.

O endereço da API é definido em `api.js`. Altere `API_BASE_URL` para apontar ao ambiente desejado antes de publicar o front-end.

## Publicação

- O front-end pode ser publicado como site estático pelo GitHub Pages.
- O back-end precisa ser executado separadamente, com acesso ao PostgreSQL.
- Configure o endereço da API e as credenciais/segredos apropriados para cada ambiente.
