export interface Product {
  id?: string;
  name: string;
  description: string;
  price: number;
  category: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CreateProductDto {
  name: string;
  description: string;
  price: number;
  category: string;
}

export interface UpdateProductDto {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
}

export interface ProductEvent {
  eventId: string;
  timestamp: Date;
  action: 'list' | 'create' | 'update' | 'delete' | 'get';
  data?: any;
  productId?: string;
}
