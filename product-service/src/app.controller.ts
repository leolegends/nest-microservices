import { Controller, Get, Post, Body } from '@nestjs/common';
import { ProductService } from './product/product.service';

@Controller()
export class AppController {
  constructor(private readonly productService: ProductService) {}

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

  @Post('test-create')
  async testCreate(@Body() data: any) {
    try {
      const product = await this.productService.create(data);
      return { success: true, data: product };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  @Get('test-list')
  async testList() {
    try {
      const products = await this.productService.findAll();
      return { success: true, data: products };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}
