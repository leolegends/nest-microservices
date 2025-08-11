import { Product } from '../product/product.entity';

export const AppDataSource = {
  type: 'postgres' as const,
  host: 'localhost',
  port: 5433,
  username: 'postgres',
  password: 'postgres',
  database: 'products_db',
  synchronize: true, // Apenas para desenvolvimento
  logging: true,
  entities: [Product],
  migrations: [],
  subscribers: [],
};
