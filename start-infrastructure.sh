#!/bin/bash

echo "🚀 Starting NestJS Microservices with Kafka..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start infrastructure services
echo "📦 Starting infrastructure services (Kafka, PostgreSQL)..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if Kafka is ready
echo "🔍 Checking Kafka status..."
while ! docker exec kafka kafka-topics --bootstrap-server localhost:9092 --list > /dev/null 2>&1; do
    echo "⏳ Waiting for Kafka to be ready..."
    sleep 5
done

# Check if PostgreSQL is ready
echo "🔍 Checking PostgreSQL status..."
while ! docker exec postgres pg_isready -U postgres > /dev/null 2>&1; do
    echo "⏳ Waiting for PostgreSQL to be ready..."
    sleep 5
done

echo "✅ All infrastructure services are ready!"
echo ""
echo "📋 Service URLs:"
echo "   - Kafka: localhost:9092"
echo "   - PostgreSQL: localhost:5432"
echo "   - PgAdmin: http://localhost:8080 (admin@admin.com / admin)"
echo ""
echo "🚀 You can now start the microservices:"
echo "   cd product-service && npm install && npm run start:dev"
echo "   cd api-gateway && npm install && npm run start:dev"
