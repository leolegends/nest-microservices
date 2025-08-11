# 🚀 Deploy e Produção - NestJS Microservices

Este guia fornece instruções para levar o projeto para produção com as melhores práticas de segurança, performance e monitoramento.

## 📋 Checklist de Produção

### ✅ Configurações Obrigatórias

- [ ] Variáveis de ambiente configuradas
- [ ] Secrets gerenciados adequadamente
- [ ] SSL/TLS habilitado
- [ ] Rate limiting implementado
- [ ] Monitoramento configurado
- [ ] Backup automático do banco
- [ ] CI/CD pipeline configurado
- [ ] Health checks implementados

## 🌍 Variáveis de Ambiente

### API Gateway (.env)
```env
# Aplicação
NODE_ENV=production
PORT=3000
LOG_LEVEL=info

# Kafka
KAFKA_BROKERS=kafka-cluster:9092
KAFKA_CLIENT_ID=api-gateway-prod
KAFKA_GROUP_ID=api-gateway-consumer-prod

# Monitoramento
HEALTH_CHECK_TIMEOUT=5000
REQUEST_TIMEOUT=30000

# Segurança
CORS_ORIGIN=https://yourdomain.com
```

### Product Service (.env)
```env
# Aplicação
NODE_ENV=production
PORT=3001
LOG_LEVEL=info

# Banco de Dados
DB_HOST=postgres-cluster
DB_PORT=5432
DB_USERNAME=products_user
DB_PASSWORD=${POSTGRES_PASSWORD}
DB_DATABASE=products_db
DB_SSL=true

# Kafka
KAFKA_BROKERS=kafka-cluster:9092
KAFKA_CLIENT_ID=product-service-prod
KAFKA_GROUP_ID=product-service-consumer-prod

# Performance
DB_POOL_SIZE=20
DB_CONNECTION_TIMEOUT=10000
```

## 🐳 Docker para Produção

### API Gateway Dockerfile
```dockerfile
# api-gateway/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY . .
RUN npm run build

FROM node:18-alpine AS runtime

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

WORKDIR /app

COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package.json ./package.json

USER nestjs

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

CMD ["node", "dist/main"]
```

### Product Service Dockerfile
```dockerfile
# product-service/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

COPY . .
RUN npm run build

FROM node:18-alpine AS runtime

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

WORKDIR /app

COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nestjs:nodejs /app/package.json ./package.json

USER nestjs

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

CMD ["node", "dist/main"]
```

## ☸️ Kubernetes Deployment

### Namespace
```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: microservices-prod
```

### ConfigMap
```yaml
# k8s/configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: microservices-prod
data:
  NODE_ENV: "production"
  LOG_LEVEL: "info"
  KAFKA_BROKERS: "kafka-service:9092"
  DB_HOST: "postgres-service"
  DB_PORT: "5432"
  DB_DATABASE: "products_db"
```

### Secrets
```yaml
# k8s/secrets.yaml
apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
  namespace: microservices-prod
type: Opaque
data:
  DB_PASSWORD: <base64-encoded-password>
  KAFKA_PASSWORD: <base64-encoded-password>
```

### API Gateway Deployment
```yaml
# k8s/api-gateway-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  namespace: microservices-prod
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
      - name: api-gateway
        image: your-registry/api-gateway:latest
        ports:
        - containerPort: 3000
        envFrom:
        - configMapRef:
            name: app-config
        - secretRef:
            name: app-secrets
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "256Mi"
            cpu: "100m"
          limits:
            memory: "512Mi"
            cpu: "500m"

---
apiVersion: v1
kind: Service
metadata:
  name: api-gateway-service
  namespace: microservices-prod
spec:
  selector:
    app: api-gateway
  ports:
  - port: 80
    targetPort: 3000
  type: LoadBalancer
```

### Product Service Deployment
```yaml
# k8s/product-service-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: product-service
  namespace: microservices-prod
spec:
  replicas: 2
  selector:
    matchLabels:
      app: product-service
  template:
    metadata:
      labels:
        app: product-service
    spec:
      containers:
      - name: product-service
        image: your-registry/product-service:latest
        ports:
        - containerPort: 3001
        envFrom:
        - configMapRef:
            name: app-config
        - secretRef:
            name: app-secrets
        livenessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3001
          initialDelaySeconds: 5
          periodSeconds: 5
        resources:
          requests:
            memory: "512Mi"
            cpu: "200m"
          limits:
            memory: "1Gi"
            cpu: "1000m"

---
apiVersion: v1
kind: Service
metadata:
  name: product-service
  namespace: microservices-prod
spec:
  selector:
    app: product-service
  ports:
  - port: 3001
    targetPort: 3001
  type: ClusterIP
```

## 🗄️ Database de Produção

### PostgreSQL com High Availability
```yaml
# k8s/postgres-cluster.yaml
apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: postgres-cluster
  namespace: microservices-prod
spec:
  instances: 3
  
  postgresql:
    parameters:
      max_connections: "200"
      shared_buffers: "256MB"
      effective_cache_size: "1GB"
      
  bootstrap:
    initdb:
      database: products_db
      owner: products_user
      secret:
        name: postgres-credentials
        
  storage:
    size: 100Gi
    storageClass: fast-ssd
    
  monitoring:
    enabled: true
    
  backup:
    barmanObjectStore:
      destinationPath: "s3://backup-bucket/postgres"
      s3Credentials:
        accessKeyId:
          name: s3-credentials
          key: ACCESS_KEY_ID
        secretAccessKey:
          name: s3-credentials
          key: SECRET_ACCESS_KEY
```

## 📊 Kafka de Produção

### Kafka Cluster
```yaml
# k8s/kafka-cluster.yaml
apiVersion: kafka.strimzi.io/v1beta2
kind: Kafka
metadata:
  name: kafka-cluster
  namespace: microservices-prod
spec:
  kafka:
    version: 3.4.0
    replicas: 3
    listeners:
      - name: internal
        port: 9092
        type: internal
        tls: false
      - name: external
        port: 9094
        type: loadbalancer
        tls: true
    config:
      offsets.topic.replication.factor: 3
      transaction.state.log.replication.factor: 3
      transaction.state.log.min.isr: 2
      default.replication.factor: 3
      min.insync.replicas: 2
    storage:
      type: persistent-claim
      size: 100Gi
      class: fast-ssd
  zookeeper:
    replicas: 3
    storage:
      type: persistent-claim
      size: 20Gi
      class: fast-ssd
  entityOperator:
    topicOperator: {}
    userOperator: {}
```

## 🔐 Segurança

### TLS/SSL Configuration
```typescript
// main.ts - API Gateway
import * as https from 'https';
import * as fs from 'fs';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  if (process.env.NODE_ENV === 'production') {
    const httpsOptions = {
      key: fs.readFileSync('/certs/private-key.pem'),
      cert: fs.readFileSync('/certs/certificate.pem'),
    };
    
    await app.listen(3000, () => {
      console.log('HTTPS Server running on port 3000');
    });
  } else {
    await app.listen(3000);
  }
}
```

### Rate Limiting
```typescript
// main.ts
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 100, // 100 requests per minute
    }),
  ],
})
export class AppModule {}
```

### Input Validation
```typescript
// product.dto.ts
import { IsString, IsNumber, IsNotEmpty, Min, Max } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  @Min(0.01)
  @Max(999999.99)
  price: number;

  @IsString()
  @IsNotEmpty()
  category: string;
}
```

## 📈 Monitoramento

### Prometheus Metrics
```typescript
// metrics.service.ts
import { Injectable } from '@nestjs/common';
import { Counter, Histogram, register } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly httpRequestsTotal = new Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'status_code', 'endpoint'],
  });

  private readonly httpRequestDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'endpoint'],
  });

  constructor() {
    register.registerMetric(this.httpRequestsTotal);
    register.registerMetric(this.httpRequestDuration);
  }

  incrementHttpRequests(method: string, statusCode: string, endpoint: string) {
    this.httpRequestsTotal.inc({ method, status_code: statusCode, endpoint });
  }

  observeHttpDuration(method: string, endpoint: string, duration: number) {
    this.httpRequestDuration.observe({ method, endpoint }, duration);
  }
}
```

### Grafana Dashboard
```json
{
  "dashboard": {
    "title": "NestJS Microservices",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(http_requests_total[5m])",
            "legendFormat": "{{method}} {{endpoint}}"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          }
        ]
      }
    ]
  }
}
```

## 🚨 Alerting

### Alertmanager Rules
```yaml
# alerts.yaml
groups:
- name: microservices
  rules:
  - alert: HighErrorRate
    expr: rate(http_requests_total{status_code=~"5.."}[5m]) > 0.1
    for: 5m
    annotations:
      summary: "High error rate detected"
      description: "Error rate is {{ $value }} errors per second"

  - alert: DatabaseConnectionFailed
    expr: up{job="product-service"} == 0
    for: 2m
    annotations:
      summary: "Product service is down"
      description: "Product service has been down for more than 2 minutes"

  - alert: KafkaConsumerLag
    expr: kafka_consumer_lag > 1000
    for: 5m
    annotations:
      summary: "High Kafka consumer lag"
      description: "Consumer lag is {{ $value }} messages"
```

## 🔄 CI/CD Pipeline

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - uses: actions/setup-node@v3
      with:
        node-version: '18'
    - run: npm ci
    - run: npm run test
    - run: npm run test:e2e

  build-and-push:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - uses: docker/build-push-action@v3
      with:
        context: ./api-gateway
        push: true
        tags: ${{ secrets.REGISTRY }}/api-gateway:${{ github.sha }}
    - uses: docker/build-push-action@v3
      with:
        context: ./product-service
        push: true
        tags: ${{ secrets.REGISTRY }}/product-service:${{ github.sha }}

  deploy:
    needs: build-and-push
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - uses: azure/k8s-deploy@v1
      with:
        manifests: |
          k8s/api-gateway-deployment.yaml
          k8s/product-service-deployment.yaml
        images: |
          ${{ secrets.REGISTRY }}/api-gateway:${{ github.sha }}
          ${{ secrets.REGISTRY }}/product-service:${{ github.sha }}
```

## 📊 Performance Tuning

### Node.js Optimization
```dockerfile
# Dockerfile - adicionar flags de otimização
CMD ["node", "--max-old-space-size=1024", "--gc-interval=100", "dist/main"]
```

### Kafka Producer Optimization
```typescript
// kafka.config.ts
{
  client: {
    clientId: 'api-gateway-prod',
    brokers: process.env.KAFKA_BROKERS.split(','),
  },
  producer: {
    maxInFlightRequests: 1,
    idempotent: true,
    transactionTimeout: 30000,
  },
  consumer: {
    groupId: process.env.KAFKA_GROUP_ID,
    sessionTimeout: 30000,
    heartbeatInterval: 3000,
  },
}
```

## 📋 Checklist de Deploy

### Pré-Deploy
- [ ] Backup do banco de dados
- [ ] Verificar health dos serviços dependentes
- [ ] Validar configurações de produção
- [ ] Executar testes de carga

### Deploy
- [ ] Deploy blue-green ou rolling update
- [ ] Verificar health checks
- [ ] Monitorar logs e métricas
- [ ] Validar funcionalidades críticas

### Pós-Deploy
- [ ] Verificar alertas
- [ ] Confirmar performance
- [ ] Documentar mudanças
- [ ] Comunicar status do deploy

---

## 🆘 Troubleshooting

### Comandos Úteis
```bash
# Logs dos pods
kubectl logs -f deployment/api-gateway -n microservices-prod

# Describe pod para debug
kubectl describe pod <pod-name> -n microservices-prod

# Port forwarding para debug
kubectl port-forward svc/api-gateway-service 3000:80 -n microservices-prod

# Executar comando no pod
kubectl exec -it <pod-name> -n microservices-prod -- /bin/sh
```

### Métricas Importantes
- CPU/Memory usage < 80%
- Response time < 200ms p95
- Error rate < 1%
- Kafka consumer lag < 100 messages

---

📞 **Suporte**: Para issues de produção, abra um ticket no sistema de monitoramento ou contate a equipe DevOps.
