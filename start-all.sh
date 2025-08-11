#!/bin/bash

echo "🚀 Starting all microservices..."

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check if npm is installed
if ! command_exists npm; then
    echo "❌ npm is not installed. Please install Node.js and npm first."
    exit 1
fi

# Start infrastructure
echo "📦 Starting infrastructure..."
./start-infrastructure.sh

# Install dependencies and start product-service
echo "📦 Installing dependencies for product-service..."
cd product-service
npm install

echo "🚀 Starting product-service on port 3001..."
npm run start:dev &
PRODUCT_SERVICE_PID=$!

# Go back to root and install dependencies for api-gateway
cd ..
echo "📦 Installing dependencies for api-gateway..."
cd api-gateway
npm install

echo "🚀 Starting api-gateway on port 3000..."
npm run start:dev &
API_GATEWAY_PID=$!

# Go back to root
cd ..

echo ""
echo "✅ All services started!"
echo ""
echo "📋 Service URLs:"
echo "   - API Gateway: http://localhost:3000"
echo "   - Product Service: http://localhost:3001"
echo "   - PgAdmin: http://localhost:8080"
echo ""
echo "📝 API Endpoints:"
echo "   - GET /products - List all products"
echo "   - POST /products - Create a product"
echo "   - GET /products/:id - Get a product by ID"
echo "   - PUT /products/:id - Update a product"
echo "   - DELETE /products/:id - Delete a product"
echo ""
echo "🛑 To stop all services, press Ctrl+C"

# Wait for user to stop services
trap "echo 'Stopping services...'; kill $PRODUCT_SERVICE_PID $API_GATEWAY_PID; docker-compose down; exit" INT TERM

# Keep script running
wait
