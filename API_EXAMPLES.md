# 📚 Guia Completo da API - NestJS Microservices

Este guia fornece exemplos práticos e detalhados para testar todos os endpoints da API dos microserviços.

## 🌐 URLs dos Serviços

- **API Gateway**: http://localhost:3000
- **Product Service**: http://localhost:3001  
- **PgAdmin**: http://localhost:8080
- **Kafka**: localhost:9092
- **PostgreSQL**: localhost:5433

## 📋 Testando a API

### ✅ 1. Health Check

Primeiro, verifique se os serviços estão funcionando:

```bash
# Product Service Health Check
curl http://localhost:3001/health
```

**Resposta esperada:**
```json
{
  "status": "OK",
  "service": "Product Service",
  "timestamp": "2025-08-11T20:30:00.000Z",
  "database": {
    "connected": true,
    "productCount": 0
  }
}
```

### 📖 2. Listar Produtos (GET)

```bash
curl -X GET http://localhost:3000/products
```

**Resposta (lista vazia inicialmente):**
```json
{
  "success": true,
  "data": [],
  "message": "Products retrieved successfully"
}
```

### ➕ 3. Criar Produtos (POST)

#### Exemplo 1: Smartphone
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Smartphone Samsung Galaxy S24",
    "description": "Smartphone premium com câmera de 200MP, tela AMOLED de 6.8 polegadas e 256GB de armazenamento",
    "price": 2499.99,
    "category": "Eletrônicos"
  }'
```

#### Exemplo 2: Notebook
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "MacBook Pro M3",
    "description": "Notebook profissional com chip M3, 16GB RAM e SSD de 512GB",
    "price": 12999.00,
    "category": "Computadores"
  }'
```

#### Exemplo 3: Livro
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Clean Architecture",
    "description": "Guia prático sobre arquitetura limpa em desenvolvimento de software",
    "price": 89.90,
    "category": "Livros"
  }'
```

#### Exemplo 4: Roupas
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Camiseta Nike Dri-FIT",
    "description": "Camiseta esportiva com tecnologia Dri-FIT para absorção de suor",
    "price": 149.99,
    "category": "Roupas Esportivas"
  }'
```

**Resposta de sucesso:**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Smartphone Samsung Galaxy S24",
    "description": "Smartphone premium com câmera de 200MP...",
    "price": "2499.99",
    "category": "Eletrônicos",
    "createdAt": "2025-08-11T20:30:00.000Z",
    "updatedAt": "2025-08-11T20:30:00.000Z"
  },
  "message": "Product created successfully"
}
```

### 🔍 4. Buscar Produto por ID (GET)

```bash
# Substitua {product-id} pelo ID real retornado na criação
curl -X GET http://localhost:3000/products/123e4567-e89b-12d3-a456-426614174000
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Smartphone Samsung Galaxy S24",
    "description": "Smartphone premium com câmera de 200MP...",
    "price": "2499.99",
    "category": "Eletrônicos",
    "createdAt": "2025-08-11T20:30:00.000Z",
    "updatedAt": "2025-08-11T20:30:00.000Z"
  },
  "message": "Product retrieved successfully"
}
```

### ✏️ 5. Atualizar Produto (PUT)

#### Atualização parcial:
```bash
curl -X PUT http://localhost:3000/products/123e4567-e89b-12d3-a456-426614174000 \
  -H "Content-Type: application/json" \
  -d '{
    "price": 2299.99,
    "description": "Smartphone premium com desconto especial!"
  }'
```

#### Atualização completa:
```bash
curl -X PUT http://localhost:3000/products/123e4567-e89b-12d3-a456-426614174000 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Smartphone Samsung Galaxy S24 Ultra",
    "description": "Versão Ultra com S Pen incluída e 1TB de armazenamento",
    "price": 3299.99,
    "category": "Eletrônicos Premium"
  }'
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Smartphone Samsung Galaxy S24 Ultra",
    "description": "Versão Ultra com S Pen incluída...",
    "price": "3299.99",
    "category": "Eletrônicos Premium",
    "createdAt": "2025-08-11T20:30:00.000Z",
    "updatedAt": "2025-08-11T20:35:00.000Z"
  },
  "message": "Product updated successfully"
}
```

### 🗑️ 6. Deletar Produto (DELETE)

```bash
curl -X DELETE http://localhost:3000/products/123e4567-e89b-12d3-a456-426614174000
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "message": "Product with ID 123e4567-e89b-12d3-a456-426614174000 has been successfully deleted"
  },
  "message": "Product deleted successfully"
}
```

## 🎭 Testando Cenários Avançados

### 📊 Criando Múltiplos Produtos para Teste

Execute este script para popular o banco com dados de teste:

```bash
#!/bin/bash
echo "🚀 Criando produtos de teste..."

# Produtos de diferentes categorias
products=(
  '{"name":"iPhone 15 Pro","description":"Smartphone Apple com chip A17 Pro","price":5499.00,"category":"Eletrônicos"}'
  '{"name":"Dell XPS 13","description":"Ultrabook premium com Intel i7","price":4999.99,"category":"Computadores"}'
  '{"name":"Clean Code","description":"Livro sobre código limpo por Robert Martin","price":89.90,"category":"Livros"}'
  '{"name":"Tênis Nike Air Max","description":"Tênis esportivo com tecnologia Air","price":299.99,"category":"Calçados"}'
  '{"name":"Echo Dot 5ª Geração","description":"Smart speaker com Alexa","price":179.99,"category":"Casa Inteligente"}'
  '{"name":"Cadeira Gamer","description":"Cadeira ergonômica para gamers","price":899.00,"category":"Móveis"}'
  '{"name":"Kindle Paperwhite","description":"E-reader à prova d água","price":399.99,"category":"Eletrônicos"}'
  '{"name":"Café Especial 250g","description":"Café gourmet 100% arábica","price":29.90,"category":"Alimentos"}'
)

for product in "${products[@]}"; do
  echo "Criando produto: $product"
  curl -X POST http://localhost:3000/products \
    -H "Content-Type: application/json" \
    -d "$product"
  echo -e "\n---"
done

echo "✅ Produtos criados com sucesso!"
```

### 🔍 Verificando a Lista Completa

```bash
curl -X GET http://localhost:3000/products | jq .
```

### 📈 Testando Performance

```bash
# Teste de carga simples (requer Apache Bench)
ab -n 100 -c 10 http://localhost:3000/products
```

## ❌ Testando Cenários de Erro

### 1. Produto não encontrado
```bash
curl -X GET http://localhost:3000/products/00000000-0000-0000-0000-000000000000
```

**Resposta:**
```json
{
  "success": false,
  "message": "Failed to retrieve product with ID: 00000000-0000-0000-0000-000000000000"
}
```

### 2. Dados inválidos na criação
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "",
    "price": "invalid"
  }'
```

### 3. Atualização de produto inexistente
```bash
curl -X PUT http://localhost:3000/products/99999999-9999-9999-9999-999999999999 \
  -H "Content-Type: application/json" \
  -d '{"name": "Produto Fantasma"}'
```

## 🔧 Debugging e Monitoramento

### Verificar Logs dos Serviços

```bash
# Logs do Product Service
docker-compose logs product-service

# Logs do Kafka
docker-compose logs kafka

# Logs do PostgreSQL
docker-compose logs postgres
```

### Conectar no Banco de Dados

```bash
# Via docker
docker exec -it postgres psql -U postgres -d products_db

# Consultas úteis
SELECT COUNT(*) FROM products;
SELECT * FROM products ORDER BY "createdAt" DESC LIMIT 5;
```

### Monitorar Tópicos Kafka

```bash
# Listar tópicos
docker exec kafka kafka-topics --bootstrap-server localhost:9092 --list

# Consumir mensagens (para debug)
docker exec kafka kafka-console-consumer \
  --bootstrap-server localhost:9092 \
  --topic product.create \
  --from-beginning
```

## 🚀 Automação com Postman

### Collection JSON para importar no Postman:

```json
{
  "info": {
    "name": "NestJS Microservices",
    "description": "API collection for testing the microservices"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": "http://localhost:3001/health"
      }
    },
    {
      "name": "List Products",
      "request": {
        "method": "GET",
        "header": [],
        "url": "http://localhost:3000/products"
      }
    },
    {
      "name": "Create Product",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"name\": \"{{$randomProductName}}\",\n  \"description\": \"{{$randomLoremSentence}}\",\n  \"price\": {{$randomInt}}.{{$randomInt}},\n  \"category\": \"{{$randomWord}}\"\n}"
        },
        "url": "http://localhost:3000/products"
      }
    }
  ]
}
```

## 📝 Resumo dos Status Codes

- **200 OK**: Operação bem-sucedida (GET, PUT)
- **201 Created**: Produto criado com sucesso (POST)
- **400 Bad Request**: Dados inválidos
- **404 Not Found**: Produto não encontrado
- **500 Internal Server Error**: Erro interno do servidor

## 🎯 Próximos Testes

1. **Load Testing**: Use ferramentas como Artillery ou k6
2. **Integration Tests**: Implemente testes automatizados
3. **Circuit Breaker**: Teste comportamento com falhas
4. **Rate Limiting**: Implemente e teste limites de requisições

---

💡 **Dica**: Use `jq` para formatar as respostas JSON: `curl ... | jq .`
