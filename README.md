# E-commerce Performance Lab API

API REST local para aulas de testes de performance com k6. A aplicação usa Node.js, Express e armazenamento exclusivamente em memória; não depende de banco de dados nem de serviços externos. Os dados iniciais são criados novamente a cada inicialização.

## Requisitos e instalação

- Node.js 18 ou superior e npm.

Na pasta do projeto:

```bash
npm install
npm start
```

O serviço inicia em `http://localhost:3000`. Para desenvolvimento com reinício automático: `npm run dev`.

## Usuário de demonstração e autenticação

Credenciais: `admin@ecommerce.local` / `123456`.

```bash
curl -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"admin@ecommerce.local","password":"123456"}'
```

A resposta inclui `token` e `user`. Envie o token nas rotas protegidas usando `Authorization: Bearer <token>`. Também é possível criar uma conta com `POST /auth/register`.

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| GET | `/status` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público |
| GET | `/auth/me` | JWT |
| GET, POST | `/categories` | POST exige JWT |
| GET | `/categories/:id` | Público |
| GET, POST | `/products` | POST exige JWT |
| GET, PATCH, DELETE | `/products/:id` | PATCH/DELETE exigem JWT |
| GET | `/products/:id/stock` | Público |
| GET | `/search/products` | Público |
| GET, DELETE | `/cart` | JWT |
| POST | `/cart/items` | JWT |
| PATCH, DELETE | `/cart/items/:productId` | JWT |
| GET, POST | `/orders` | JWT |
| GET | `/orders/:id` | JWT |
| PATCH | `/orders/:id/status` | JWT |
| GET, PATCH | `/users/me` | JWT |

As listas de produtos aceitam `category`, `minPrice`, `maxPrice`, `search`, `page` e `limit`. A busca aceita `q`, `category`, `minPrice`, `maxPrice`, `page` e `limit`. `GET /orders` aceita filtro `status`.

## Exemplos

```bash
curl 'http://localhost:3000/products?category=Computers&minPrice=500&maxPrice=5000&page=1&limit=10'
curl 'http://localhost:3000/search/products?q=notebook&category=Computers&minPrice=1000&maxPrice=5000'
curl http://localhost:3000/status
curl http://localhost:3000/cart -H 'Authorization: Bearer SEU_TOKEN'
curl -X POST http://localhost:3000/cart/items -H 'Authorization: Bearer SEU_TOKEN' -H 'Content-Type: application/json' -d '{"productId":10,"quantity":2}'
curl -X POST http://localhost:3000/orders -H 'Authorization: Bearer SEU_TOKEN'
```

Exemplo de resposta paginada: `{"items":[{"id":1,"name":"Notebook Pro 15 1","categoryId":1,"price":49.9,"stock":20,"createdAt":"..."}],"page":1,"limit":10,"total":100,"totalPages":10}`. Um pedido contém `id`, `userId`, `items`, `total`, `status` e `createdAt`.

## Swagger / OpenAPI

Abra [http://localhost:3000/api-docs](http://localhost:3000/api-docs). A especificação JSON fica em `/api-docs/openapi.json`. No Swagger UI, use **Authorize** e informe o JWT para explorar rotas protegidas.

## Testes automatizados

```bash
npm test
```

Os testes usam Jest e Supertest e executam localmente sem serviços externos.

## Testes de performance com k6

Com a API em execução (`npm start`) e o k6 instalado, rode os comandos na raiz do projeto:

```bash
# Consulta e cadastro de produtos
k6 run k6/modularized_tests/tests/test.js

# Teste de desempenho de endpoints GET
k6 run k6/modularized_tests/tests/test1.js
```

`BASE_URL` configura o endereço da API. Em `test1.js`, `ENDPOINT` configura a rota consultada e, por padrão, seu valor é `products`.

```bash
k6 run -e BASE_URL=http://localhost:3000 -e ENDPOINT=products \
  k6/modularized_tests/tests/test1.js
```

### Conceitos do desafio

| Conceito | Aplicação nos testes |
|---|---|
| Ramp-up e ramp-down (`stages`) | `test.js` aumenta a carga até 10 VUs e depois reduz até zero. |
| Think Time (`sleep`) | `test.js` pausa os VUs por 1 segundo entre requisições. |
| Checks | Os scripts validam o status HTTP; `test.js` também valida os dados do produto. |
| Thresholds | Os scripts definem limites de duração média de até 400 ms e taxa de falhas de até 1%. |
| Geração dinâmica de dados únicos | `fixtures/produtoNovo.js` gera os dados e um nome único para cada produto enviado no POST. |
| Reutilização de dados de outra request | `setup()` faz login e compartilha o token, usado nas chamadas autenticadas. |
| Variáveis de ambiente | `BASE_URL` configura o endereço da API e `ENDPOINT` configura a rota em `test1.js`. |
| Massa externa com `SharedArray` | `test.js` lê `fixtures/dados.json` e usa os produtos no GET por ID. |
| Função `setup()` | Os dois scripts fazem login antes das iterações e retornam o token. |
| Métricas customizadas | `test.js` mede duração/quantidade de requisições; `test1.js` mede duração/erros. |
| Modelo fechado | `test.js` controla a quantidade de VUs usando `stages`. |
| Modelo aberto (throughput) | `test1.js` declara `constant-arrival-rate`, com taxa de 10 iterações por segundo. |
| Modularização | Login e POST estão em `helpers/requests/`; geração de produto em `fixtures/`; scripts em `tests/`. |



