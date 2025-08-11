import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto, UpdateProductDto } from './product.interface';

@Controller('products')
export class ProductController {
  private readonly logger = new Logger(ProductController.name);

  constructor(private readonly productService: ProductService) {}

  @Get()
  async getAllProducts() {
    try {
      this.logger.log('Getting all products');
      const products = await this.productService.getAllProducts();
      return {
        success: true,
        data: products,
        message: 'Products retrieved successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to get products: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to retrieve products',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  async getProductById(@Param('id') id: string) {
    try {
      this.logger.log(`Getting product with ID: ${id}`);
      const product = await this.productService.getProductById(id);
      return {
        success: true,
        data: product,
        message: 'Product retrieved successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to get product ${id}: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to retrieve product',
        },
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Post()
  async createProduct(@Body() createProductDto: CreateProductDto) {
    try {
      this.logger.log('Creating new product');
      const product = await this.productService.createProduct(createProductDto);
      return {
        success: true,
        data: product,
        message: 'Product created successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to create product: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to create product',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Put(':id')
  async updateProduct(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    try {
      this.logger.log(`Updating product with ID: ${id}`);
      const product = await this.productService.updateProduct(id, updateProductDto);
      return {
        success: true,
        data: product,
        message: 'Product updated successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to update product ${id}: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to update product',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Delete(':id')
  async deleteProduct(@Param('id') id: string) {
    try {
      this.logger.log(`Deleting product with ID: ${id}`);
      const result = await this.productService.deleteProduct(id);
      return {
        success: true,
        data: result,
        message: 'Product deleted successfully',
      };
    } catch (error) {
      this.logger.error(`Failed to delete product ${id}: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: error.message || 'Failed to delete product',
        },
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
