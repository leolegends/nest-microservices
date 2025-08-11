# 🏗️ Arquitetura e Padrões - NestJS Microservices

Este documento detalha os padrões arquiteturais, decisões de design e boas práticas implementadas no projeto.

## 📐 Padrões Arquiteturais

### 1. Event-Driven Architecture (EDA)

A arquitetura baseada em eventos permite comunicação assíncrona e desacoplada entre serviços.

```typescript
// API Gateway - Publicando evento
const event: ProductEvent = {
  eventId: uuidv4(),
  timestamp: new Date(),
  action: 'create',
  data: createProductDto,
};

this.kafkaClient.send('product.create', event);
```

**Vantagens:**
- ✅ Baixo acoplamento entre serviços
- ✅ Escalabilidade horizontal
- ✅ Tolerância a falhas
- ✅ Auditoria natural (log de eventos)

### 2. Request-Reply Pattern

Implementação de comunicação síncrona sobre infraestrutura assíncrona.

```typescript
// Envio com aguardo de resposta
const response$ = this.kafkaClient.send('product.create', event).pipe(
  timeout(10000),
  take(1)
);

const result = await response$.toPromise();
```

**Características:**
- ⏱️ Timeout configurável (10s)
- 🔄 Retry automático pelo Kafka
- 📨 Correlação de mensagens via eventId

### 3. Database per Service

Cada microserviço possui seu próprio banco de dados.

```
API Gateway ──────┐
                  │
                  ▼
              Apache Kafka
                  │
                  ▼
Product Service ──► PostgreSQL
```

**Benefícios:**
- 🛡️ Isolamento de dados
- 🚀 Autonomia tecnológica
- 📈 Escalabilidade independente

### 4. CQRS (Command Query Responsibility Segregation)

Separação conceitual entre operações de escrita e leitura.

```typescript
// Commands (Write)
@MessagePattern('product.create')
async handleCreateProduct(@Payload() event: ProductEvent) {
  return await this.productService.create(event.data);
}

// Queries (Read)
@MessagePattern('product.list')
async handleListProducts(@Payload() event: ProductEvent) {
  return await this.productService.findAll();
}
```

## 🔄 Fluxos de Comunicação

### Fluxo de Criação de Produto

```mermaid
sequenceDiagram
    participant C as Cliente
    participant AG as API Gateway
    participant K as Kafka
    participant PS as Product Service
    participant DB as PostgreSQL

    Note over C,DB: Fluxo de Criação de Produto
    
    C->>+AG: POST /products
    AG->>AG: Validar entrada
    AG->>AG: Gerar eventId único
    
    AG->>+K: Publish product.create
    Note right of K: Topic: product.create<br/>EventId: uuid<br/>Timestamp: now()
    
    K->>+PS: Consume event
    PS->>PS: Processar dados
    PS->>+DB: INSERT produto
    DB-->>-PS: Produto criado
    
    PS->>+K: Publish response
    Note right of K: Topic: product.response<br/>CorrelationId: eventId
    
    K-->>-AG: Response recebida
    AG->>AG: Processar resposta
    AG-->>-C: HTTP 201 + Product JSON
```

### Fluxo de Listagem de Produtos

```mermaid
sequenceDiagram
    participant C as Cliente
    participant AG as API Gateway
    participant K as Kafka
    participant PS as Product Service
    participant DB as PostgreSQL

    C->>+AG: GET /products
    AG->>+K: Publish product.list
    K->>+PS: Consume event
    PS->>+DB: SELECT * FROM products
    DB-->>-PS: Lista de produtos
    PS->>+K: Publish response
    K-->>-AG: Response com produtos
    AG-->>-C: HTTP 200 + Products[]
```

## 📊 Estrutura de Dados

### Event Schema

```typescript
interface ProductEvent {
  eventId: string;        // UUID único para correlação
  timestamp: Date;        // Timestamp UTC do evento
  action: EventAction;    // Tipo de operação
  data?: any;            // Payload (para create/update)
  productId?: string;    // ID do produto (para get/update/delete)
}

type EventAction = 'list' | 'create' | 'update' | 'delete' | 'get';
```

### Product Entity

```typescript
@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('text')
  description: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column()
  category: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

## 🛠️ Configurações Técnicas

### Kafka Configuration

#### API Gateway (Producer + Consumer)
```typescript
{
  transport: Transport.KAFKA,
  options: {
    client: {
      clientId: 'api-gateway',
      brokers: ['localhost:9092'],
    },
    consumer: {
      groupId: 'api-gateway-consumer',
    },
  },
}
```

#### Product Service (Consumer only)
```typescript
{
  transport: Transport.KAFKA,
  options: {
    client: {
      clientId: 'product-service',
      brokers: ['localhost:9092'],
    },
    consumer: {
      groupId: 'product-service-consumer',
    },
  },
}
```

### PostgreSQL Configuration

```typescript
{
  type: 'postgres',
  host: 'localhost',
  port: 5433,
  username: 'postgres',
  password: 'postgres',
  database: 'products_db',
  entities: [Product],
  synchronize: true, // Apenas desenvolvimento
  logging: true,
}
```

## 🔐 Tratamento de Erros

### Estratégias Implementadas

#### 1. Timeout Protection
```typescript
const response$ = this.kafkaClient.send('product.create', event).pipe(
  timeout(10000), // 10 segundos
  take(1)
);
```

#### 2. Error Handling
```typescript
try {
  const result = await response$.toPromise();
  return result;
} catch (error) {
  this.logger.error(`Failed to create product: ${error.message}`);
  throw new Error('Failed to create product');
}
```

#### 3. Graceful Degradation
- Logs detalhados para debugging
- Mensagens de erro amigáveis para o cliente
- Health checks para monitoramento

## 📈 Considerações de Performance

### Kafka Optimizations

1. **Batch Processing**: Kafka agrupa mensagens automaticamente
2. **Partitioning**: Distribuição de carga entre partições
3. **Compression**: Compressão gzip/snappy habilitada

### Database Optimizations

1. **Connection Pooling**: TypeORM gerencia pool de conexões
2. **Query Optimization**: Índices automáticos em chaves primárias
3. **Prepared Statements**: Proteção contra SQL injection

### Application Optimizations

1. **Async Processing**: Todas as operações são assíncronas
2. **Memory Management**: Garbage collection otimizado do Node.js
3. **Logging**: Logs estruturados para análise

## 🚦 Monitoramento e Observabilidade

### Health Checks

```typescript
@Get('health')
async getHealth() {
  const productCount = await this.productService.count();
  return {
    status: 'OK',
    service: 'Product Service',
    timestamp: new Date().toISOString(),
    database: {
      connected: true,
      productCount,
    },
  };
}
```

### Logging Strategy

```typescript
// Structured logging
this.logger.log(`Processing event: ${event.eventId}`, {
  action: event.action,
  timestamp: event.timestamp,
  productId: event.productId,
});
```

### Metrics to Monitor

- **Throughput**: Mensagens/segundo processadas
- **Latency**: Tempo de resposta end-to-end
- **Error Rate**: Taxa de erros por tipo
- **Resource Usage**: CPU, memória, storage

## 🔮 Evoluções Futuras

### Padrões Avançados a Implementar

#### 1. Saga Pattern
Para transações distribuídas complexas:
```typescript
// Exemplo: Processamento de pedido
CreateOrder → ReserveInventory → ProcessPayment → ShipOrder
```

#### 2. Circuit Breaker
Para tolerância a falhas:
```typescript
@CircuitBreaker({
  failureThreshold: 5,
  timeout: 10000,
  resetTimeout: 30000
})
async callExternalService() {
  // Chamada protegida
}
```

#### 3. Event Sourcing
Para auditoria completa:
```typescript
// Armazenar eventos em vez de estado final
ProductCreated → ProductUpdated → ProductDeleted
```

## 🏆 Boas Práticas Implementadas

### ✅ Design Patterns
- **Factory Pattern**: Criação de eventos
- **Observer Pattern**: Listeners de eventos Kafka
- **Dependency Injection**: Inversão de controle

### ✅ Code Quality
- **TypeScript**: Tipagem estática
- **ESLint**: Linting automático
- **Prettier**: Formatação consistente

### ✅ Architecture Principles
- **Single Responsibility**: Cada serviço tem uma responsabilidade
- **Open/Closed**: Extensível para novos eventos
- **Dependency Inversion**: Abstrações sobre implementações

### ✅ Operational Excellence
- **Health Checks**: Monitoramento de saúde
- **Structured Logging**: Logs pesquisáveis
- **Graceful Shutdown**: Finalização limpa dos serviços

## 📚 Referências e Inspirações

- [Microservices Patterns - Chris Richardson](https://microservices.io/)
- [Building Event-Driven Microservices - Adam Bellemare](https://www.oreilly.com/library/view/building-event-driven-microservices/9781492057888/)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)
- [Domain-Driven Design - Eric Evans](https://domainlanguage.com/ddd/)

---

Este documento evolui com o projeto. Para sugestões de melhorias ou correções, abra uma issue no repositório.
