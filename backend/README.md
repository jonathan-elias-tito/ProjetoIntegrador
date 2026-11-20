# Dark Kitchen – Back-end (Spring Boot)

API REST que substitui o Firebase do front-end Angular. Os dados ficam no MySQL.

## Rodar no seu computador

1. Deixe o MySQL ligado. O banco `dark_kitchen` é criado sozinho.
   Copie `src/main/resources/application-local.properties.example` para
   `application-local.properties` (mesma pasta) e coloque a senha do seu MySQL.
   Esse arquivo está no `.gitignore`: a senha nunca vai para o GitHub.
2. Abra a pasta `backend` no Eclipse/IntelliJ como projeto Maven e rode `DarkKitchenApplication`,
   ou no terminal: `mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
3. Teste: http://localhost:8080/api/restaurante/status deve mostrar `{"aberto":true}`.

Depois rode o Angular na pasta de cima com `npm install` e `npm start` (http://localhost:4200).

## Rotas

| Método | Rota | Quem usa |
|---|---|---|
| GET | /api/cardapio | cliente / dono |
| POST, PUT, DELETE | /api/cardapio[/{id}] | dono (login) |
| GET, POST, PUT, DELETE | /api/estoque[/{id}] | dono (login) |
| GET, POST | /api/pedidos | cliente, cozinha, entregador, dono |
| PATCH | /api/pedidos/{id}/status `{status}` | cozinha |
| PATCH | /api/pedidos/{id}/aceitar-entrega `{entregadorNome}` | entregador |
| PATCH | /api/pedidos/{id}/finalizar-entrega `{codigo}` | entregador |
| GET | /api/restaurante/status | todos |
| PUT | /api/restaurante/status `{aberto}` | dono (login) |
| POST | /api/restaurante/fechar | dono (login) |
| GET | /api/restaurante/fechamentos, /api/restaurante/faturamento | dono (login) |
| POST | /api/auth/cadastro, /api/auth/login | tela do dono |
| GET | /api/auth/me | guard do Angular |

As rotas do dono exigem o cabeçalho `Authorization: Bearer <token>`, que o Angular envia sozinho depois do login.

## Deploy

**Back-end (ex.: Render ou Railway)** – crie um serviço a partir do repositório usando a pasta `backend`
(tem `Dockerfile`) e configure as variáveis:

- `DB_URL` = `jdbc:mysql://HOST:PORTA/NOME_DO_BANCO?useSSL=true&serverTimezone=America/Sao_Paulo`
- `DB_USERNAME`, `DB_PASSWORD`
- `CORS_ORIGINS` = endereço do front publicado (ex.: `https://dark-kiitchen.web.app`)

**Front-end** – em `src/environments/environment.ts` troque `apiUrl` pela URL do back-end publicado
(terminando em `/api`), rode `npm run build` e publique a pasta `dist/TrabalhoThiago/browser`
(ex.: `firebase deploy` no Firebase Hosting, que continua configurado no `firebase.json`).
