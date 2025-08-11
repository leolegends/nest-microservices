import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';
import { CreateProductDto, UpdateProductDto } from './product.interface';

@Injectable()
export class ProductService {
  private readonly logger = new Logger(ProductService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findAll(): Promise<Product[]> {
    this.logger.log('Fetching all products from database');
    return await this.productRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Product> {
    this.logger.log(`Fetching product with ID: ${id}`);
    const product = await this.productRepository.findOne({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    return product;
  }

  async create(createProductDto: CreateProductDto): Promise<Product> {
    this.logger.log('Creating new product');
    const product = this.productRepository.create(createProductDto);
    const savedProduct = await this.productRepository.save(product);
    this.logger.log(`Product created with ID: ${savedProduct.id}`);
    return savedProduct;
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    this.logger.log(`Updating product with ID: ${id}`);
    
    const product = await this.findOne(id);
    Object.assign(product, updateProductDto);
    
    const updatedProduct = await this.productRepository.save(product);
    this.logger.log(`Product updated with ID: ${updatedProduct.id}`);
    return updatedProduct;
  }

  async remove(id: string): Promise<{ success: boolean; message: string }> {
    this.logger.log(`Removing product with ID: ${id}`);
    
    const product = await this.findOne(id);
    await this.productRepository.remove(product);
    
    this.logger.log(`Product removed with ID: ${id}`);
    return {
      success: true,
      message: `Product with ID ${id} has been successfully deleted`,
    };
  }

  async count(): Promise<number> {
    return await this.productRepository.count();
  }
}
