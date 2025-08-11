# NestJS Microservices com Apache Kafka

Este projeto demonstra uma arquitetura completa de microserviços usando NestJS, Apache Kafka para mensageria assíncrona e PostgreSQL para persistência de dados. O sistema implementa um padrão de comunicação event-driven entre serviços independentes.

## 🏗️ Arquitetura

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Client/UI     │    │   API Gateway   │    │ Product Service │
│                 │    │   (Port 3000)   │    │   (Port 3001)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │ HTTP REST APIs        │                       │
         └───────────────────────┘                       │
                                 │                       │
                                 │    Apache Kafka       │
                                 │   Message Broker      │
                                 └───────────────────────┘
                                                         │
                                 ┌─────────────────┐    │
                                 │   PostgreSQL    │    │
                                 │   Database      │    │
                                 │   (Port 5433)   │    │
                                 └─────────────────┘────┘
```

### Componentes

#### 🚪 **API Gateway**
- **Responsabilidade**: Interface REST para clientes externos
- **Tecnologias**: NestJS, Kafka Client
- **Funcionalidades**:
  - Expõe endpoints REST para operações CRUD
  - Publica eventos no Kafka para processamento assíncrono
  - Aguarda respostas via padrão Request-Reply do Kafka
  - Validação de entrada e tratamento de erros

#### 🔧 **Product Service**
- **Responsabilidade**: Lógica de negócio e persistência de dados
- **Tecnologias**: NestJS, TypeORM, PostgreSQL, Kafka Consumer
- **Funcionalidades**:
  - Processa eventos de produtos via Kafka
  - Gerencia operações CRUD no banco de dados
  - Envia respostas de volta via Kafka
  - Health check para monitoramento

#### 📨 **Apache Kafka**
- **Responsabilidade**: Message broker para comunicação assíncrona
- **Padrão**: Event-driven architecture com Request-Reply
- **Tópicos**:
  - `product.list` - Listar produtos
  - `product.get` - Buscar produto por ID
  - `product.create` - Criar novo produto
  - `product.update` - Atualizar produto
  - `product.delete` - Deletar produto

#### 🗄️ **PostgreSQL**
- **Responsabilidade**: Armazenamento persistente
- **Schema**: Tabela `products` com campos completos
- **Features**: UUID como chave primária, timestamps automáticos

## 🚀 Tecnologias

- **Backend**: NestJS (Node.js Framework)
- **Mensageria**: Apache Kafka + Zookeeper
- **Banco de Dados**: PostgreSQL 15
- **ORM**: TypeORM
- **Containerização**: Docker & Docker Compose
- **Admin Tools**: PgAdmin para PostgreSQL

## 📋 Pré-requisitos

- Node.js 18+
- Docker & Docker Compose
- npm ou yarn

## 🛠️ Instalação e Execução

### 1. Clone o repositório
```bash
git clone <repository-url>
cd nest-microservices
```

### 2. Inicie a infraestrutura
```bash
# Subir Kafka, Zookeeper, PostgreSQL e PgAdmin
docker-compose up -d

# Ou use o script auxiliar
./start-infrastructure.sh
```

### 3. Instalar dependências e executar os serviços

#### Opção A: Execução manual
```bash
# Terminal 1 - Product Service
cd product-service
npm install
npm run start:dev

# Terminal 2 - API Gateway  
cd api-gateway
npm install
npm run start:dev
```

#### Opção B: Script automatizado
```bash
./start-all.sh
```

### 4. Verificar se os serviços estão funcionando
```bash
# Health check do Product Service
curl http://localhost:3001/health

# Testar API Gateway
curl http://localhost:3000/products
```

## 🔌 API Endpoints

### API Gateway (http://localhost:3000)

#### Listar todos os produtos
```bash
GET /products
curl -X GET http://localhost:3000/products
```

#### Buscar produto por ID
```bash
GET /products/:id
curl -X GET http://localhost:3000/products/{product-id}
```

#### Criar novo produto
```bash
POST /products
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Smartphone Samsung Galaxy",
    "description": "Smartphone com tela de 6.1 polegadas e 128GB",
    "price": 1299.99,
    "category": "Eletrônicos"
  }'
```

#### Atualizar produto
```bash
PUT /products/:id
curl -X PUT http://localhost:3000/products/{product-id} \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Smartphone Samsung Galaxy S24",
    "price": 1199.99
  }'
```

#### Deletar produto
```bash
DELETE /products/:id
curl -X DELETE http://localhost:3000/products/{product-id}
```

### Product Service (http://localhost:3001)
- `GET /health` - Health check e status do serviço

## 📡 Fluxo de Comunicação

### Exemplo: Criação de Produto

```mermaid
sequenceDiagram
    participant C as Cliente
    participant AG as API Gateway
    participant K as Kafka
    participant PS as Product Service
    participant DB as PostgreSQL

    C->>AG: POST /products (JSON)
    AG->>AG: Validar dados
    AG->>K: Publicar evento 'product.create'
    K->>PS: Consumir evento
    PS->>DB: INSERT produto
    DB->>PS: Confirmar inserção
    PS->>K: Publicar resposta
    K->>AG: Receber resposta
    AG->>C: Retornar produto criado
```

### Eventos Kafka

#### Estrutura do Evento
```typescript
interface ProductEvent {
  eventId: string;        // UUID único do evento
  timestamp: Date;        // Timestamp da criação
  action: 'list' | 'create' | 'update' | 'delete' | 'get';
  data?: any;            // Dados do produto (para create/update)
  productId?: string;    // ID do produto (para get/update/delete)
}
```

#### Exemplo de Payload
```json
{
  "eventId": "123e4567-e89b-12d3-a456-426614174000",
  "timestamp": "2025-08-11T20:30:00.000Z",
  "action": "create",
  "data": {
    "name": "Smartphone Samsung Galaxy",
    "description": "Smartphone com tela de 6.1 polegadas",
    "price": 1299.99,
    "category": "Eletrônicos"
  }
}
```

## 🗃️ Schema do Banco

### Tabela: products
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR NOT NULL,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW()
);
```

## 🔧 Ferramentas de Monitoramento

- **PgAdmin**: http://localhost:8080
  - Email: admin@admin.com
  - Senha: admin
- **Product Service Health**: http://localhost:3001/health
- **Kafka**: localhost:9092
- **PostgreSQL**: localhost:5433

## 📦 Estrutura do Projeto

```
nest-microservices/
├── api-gateway/                 # Serviço de API Gateway
│   ├── src/
│   │   ├── product/            # Módulo de produtos
│   │   │   ├── product.controller.ts
│   │   │   ├── product.service.ts
│   │   │   └── product.interface.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── package.json
├── product-service/            # Serviço de produtos
│   ├── src/
│   │   ├── product/           # Módulo de produtos
│   │   │   ├── product.entity.ts
│   │   │   ├── product.controller.ts
│   │   │   ├── product.service.ts
│   │   │   ├── product.module.ts
│   │   │   └── product.interface.ts
│   │   ├── database/          # Configuração do banco
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── package.json
├── docker-compose.yml         # Infraestrutura
├── start-infrastructure.sh    # Script para infraestrutura
├── start-all.sh              # Script para todos os serviços
└── API_EXAMPLES.md           # Exemplos de uso da API
```

## 🚦 Padrões Implementados

### 1. **Event-Driven Architecture**
- Comunicação assíncrona via eventos
- Baixo acoplamento entre serviços
- Escalabilidade horizontal

### 2. **Request-Reply Pattern**
- API Gateway aguarda resposta do Product Service
- Timeout configurável (10 segundos)
- Tratamento de erros robusto

### 3. **CQRS (Command Query Responsibility Segregation)**
- Separação entre comandos (write) e consultas (read)
- Otimização independente de operações

### 4. **Database per Service**
- Cada serviço possui seu próprio banco
- Isolamento de dados
- Autonomia tecnológica

## 🎯 Vantagens da Arquitetura

- **Escalabilidade**: Serviços podem ser escalados independentemente
- **Resiliência**: Falha em um serviço não afeta os outros
- **Flexibilidade**: Tecnologias diferentes por serviço
- **Manutenibilidade**: Código organizado e responsabilidades claras
- **Performance**: Processamento assíncrono para operações pesadas

## 🐛 Troubleshooting

### Problemas comuns:

1. **Erro de conexão Kafka**: Aguarde alguns segundos após `docker-compose up`
2. **Porta ocupada**: Verifique se as portas 3000, 3001, 5433, 9092 estão livres
3. **Product Service não responde**: Verifique se o PostgreSQL está rodando
4. **Timeout nas requisições**: Kafka pode demorar para inicializar completamente

### Logs úteis:
```bash
# Logs dos containers
docker-compose logs kafka
docker-compose logs postgres

# Status dos serviços
docker-compose ps
```

## 📚 Author

- [Leonardo Ribeiro](https://github.com/leolegends)