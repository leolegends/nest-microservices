import { Controller, Logger } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ProductService } from './product.service';
import { ProductEvent } from './product.interface';

@Controller()
export class ProductController {
  private readonly logger = new Logger(ProductController.name);

  constructor(private readonly productService: ProductService) {}

  @MessagePattern('product.list')
  async handleListProducts(@Payload() event: ProductEvent) {
    this.logger.log(`Handling list products event: ${event.eventId}`);
    
    try {
      const products = await this.productService.findAll();
      this.logger.log(`Found ${products.length} products for event: ${event.eventId}`);
      return products;
    } catch (error) {
      this.logger.error(`Failed to list products for event ${event.eventId}: ${error.message}`);
      throw error;
    }
  }

  @MessagePattern('product.get')
  async handleGetProduct(@Payload() event: ProductEvent) {
    this.logger.log(`Handling get product event: ${event.eventId} for product: ${event.productId}`);
    
    try {
      const product = await this.productService.findOne(event.productId);
      this.logger.log(`Found product for event: ${event.eventId}`);
      return product;
    } catch (error) {
      this.logger.error(`Failed to get product for event ${event.eventId}: ${error.message}`);
      throw error;
    }
  }

  @MessagePattern('product.create')
  async handleCreateProduct(@Payload() event: ProductEvent) {
    this.logger.log(`Handling create product event: ${event.eventId}`);
    
    try {
      const product = await this.productService.create(event.data);
      this.logger.log(`Created product for event: ${event.eventId}`);
      return product;
    } catch (error) {
      this.logger.error(`Failed to create product for event ${event.eventId}: ${error.message}`);
      throw error;
    }
  }

  @MessagePattern('product.update')
  async handleUpdateProduct(@Payload() event: ProductEvent) {
    this.logger.log(`Handling update product event: ${event.eventId} for product: ${event.productId}`);
    
    try {
      const product = await this.productService.update(event.productId, event.data);
      this.logger.log(`Updated product for event: ${event.eventId}`);
      return product;
    } catch (error) {
      this.logger.error(`Failed to update product for event ${event.eventId}: ${error.message}`);
      throw error;
    }
  }

  @MessagePattern('product.delete')
  async handleDeleteProduct(@Payload() event: ProductEvent) {
    this.logger.log(`Handling delete product event: ${event.eventId} for product: ${event.productId}`);
    
    try {
      const result = await this.productService.remove(event.productId);
      this.logger.log(`Deleted product for event: ${event.eventId}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to delete product for event ${event.eventId}: ${error.message}`);
      throw error;
    }
  }
}
