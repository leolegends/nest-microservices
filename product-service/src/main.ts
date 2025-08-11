import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  // Create microservice for Kafka
  const microservice = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.KAFKA,
      options: {
        client: {
          clientId: 'product-service',
          brokers: ['localhost:9092'],
          retry: {
            retries: 5
          }
        },
        consumer: {
          groupId: 'product-service-consumer',
          allowAutoTopicCreation: true,
        },
      },
    },
  );

  // Also create HTTP app for health checks
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  
  await microservice.listen();
  await app.listen(3001);
  
  console.log('🚀 Product Service running on:');
  console.log('   - Kafka Consumer: Connected');
  console.log('   - HTTP Server: http://localhost:3001');
}
bootstrap();
