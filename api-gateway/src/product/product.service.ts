import { Injectable, Inject, Logger } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { v4 as uuidv4 } from 'uuid';
import { Observable } from 'rxjs';
import { timeout, take } from 'rxjs/operators';
import { CreateProductDto, UpdateProductDto, Product, ProductEvent } from './product.interface';

@Injectable()
export class ProductService {
  private readonly logger = new Logger(ProductService.name);

  constructor(
    @Inject('KAFKA_SERVICE') private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit() {
    // Subscribe to response topics
    this.kafkaClient.subscribeToResponseOf('product.list');
    this.kafkaClient.subscribeToResponseOf('product.get');
    this.kafkaClient.subscribeToResponseOf('product.create');
    this.kafkaClient.subscribeToResponseOf('product.update');
    this.kafkaClient.subscribeToResponseOf('product.delete');
    await this.kafkaClient.connect();
    this.logger.log('Kafka client connected');
  }

  async onModuleDestroy() {
    await this.kafkaClient.close();
    this.logger.log('Kafka client disconnected');
  }

  async getAllProducts(): Promise<Product[]> {
    const eventId = uuidv4();
    const event: ProductEvent = {
      eventId,
      timestamp: new Date(),
      action: 'list',
    };

    this.logger.log(`Sending list products event: ${eventId}`);
    
    const response$ = this.kafkaClient.send('product.list', event).pipe(
      timeout(10000), // 10 second timeout
      take(1)
    );

    try {
      const result = await response$.toPromise();
      this.logger.log(`Received products response for event: ${eventId}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to get products: ${error.message}`);
      throw new Error('Failed to retrieve products');
    }
  }

  async getProductById(id: string): Promise<Product> {
    const eventId = uuidv4();
    const event: ProductEvent = {
      eventId,
      timestamp: new Date(),
      action: 'get',
      productId: id,
    };

    this.logger.log(`Sending get product event: ${eventId} for product: ${id}`);
    
    const response$ = this.kafkaClient.send('product.get', event).pipe(
      timeout(10000),
      take(1)
    );

    try {
      const result = await response$.toPromise();
      this.logger.log(`Received product response for event: ${eventId}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to get product ${id}: ${error.message}`);
      throw new Error(`Failed to retrieve product with ID: ${id}`);
    }
  }

  async createProduct(createProductDto: CreateProductDto): Promise<Product> {
    const eventId = uuidv4();
    const event: ProductEvent = {
      eventId,
      timestamp: new Date(),
      action: 'create',
      data: createProductDto,
    };

    this.logger.log(`Sending create product event: ${eventId}`);
    
    const response$ = this.kafkaClient.send('product.create', event).pipe(
      timeout(10000),
      take(1)
    );

    try {
      const result = await response$.toPromise();
      this.logger.log(`Received create product response for event: ${eventId}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to create product: ${error.message}`);
      throw new Error('Failed to create product');
    }
  }

  async updateProduct(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const eventId = uuidv4();
    const event: ProductEvent = {
      eventId,
      timestamp: new Date(),
      action: 'update',
      productId: id,
      data: updateProductDto,
    };

    this.logger.log(`Sending update product event: ${eventId} for product: ${id}`);
    
    const response$ = this.kafkaClient.send('product.update', event).pipe(
      timeout(10000),
      take(1)
    );

    try {
      const result = await response$.toPromise();
      this.logger.log(`Received update product response for event: ${eventId}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to update product ${id}: ${error.message}`);
      throw new Error(`Failed to update product with ID: ${id}`);
    }
  }

  async deleteProduct(id: string): Promise<{ success: boolean; message: string }> {
    const eventId = uuidv4();
    const event: ProductEvent = {
      eventId,
      timestamp: new Date(),
      action: 'delete',
      productId: id,
    };

    this.logger.log(`Sending delete product event: ${eventId} for product: ${id}`);
    
    const response$ = this.kafkaClient.send('product.delete', event).pipe(
      timeout(10000),
      take(1)
    );

    try {
      const result = await response$.toPromise();
      this.logger.log(`Received delete product response for event: ${eventId}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to delete product ${id}: ${error.message}`);
      throw new Error(`Failed to delete product with ID: ${id}`);
    }
  }
}
