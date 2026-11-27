# RestauranteApp

Sistema completo de gerenciamento para restaurantes, abrangendo desde o fluxo de pedidos no totem de autoatendimento até a gestão da cozinha, entregas e painel administrativo.

## 🏗️ Arquitetura do Projeto

O sistema é composto por uma arquitetura separada entre **Frontend** e **Backend**:

- **Frontend:** Desenvolvido em **Angular**, estruturado em componentes para diferentes perfis de acesso (Cliente, Cozinha, Entregadores, Gerente).
- **Backend:** API RESTful desenvolvida em **Java** com **Spring Boot**, responsável pelas regras de negócio, persistência de dados e controle de acesso.
- **Banco de Dados:** MySQL.

## 🚀 Como Executar o Projeto Localmente

Para rodar a aplicação em ambiente de desenvolvimento, é necessário executar o backend e o frontend simultaneamente.

### Pré-requisitos
- Java Development Kit (JDK 17 ou superior)
- Node.js e Angular CLI instalados
- MySQL Server (Local ou Nuvem)

---

### 1. Configuração do Banco de Dados

O backend pode se conectar a um banco local ou a uma instância na nuvem (como o Aiven). Configure as credenciais no arquivo de propriedades do backend (`src/main/resources/application.properties`).

> ⚠️ **Aviso de Segurança:** Nunca exponha senhas reais ou credenciais de produção no GitHub. Utilize variáveis de ambiente ou substitua pelos seus dados locais.

**Exemplo de configuração (MySQL Local):**
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/defaultdb?useSSL=false&serverTimezone=UTC
spring.datasource.username=root
spring.datasource.password=SUA_SENHA_LOCAL
spring.jpa.hibernate.ddl-auto=update