import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from '../../domain/entities/User';
import { PromotionCode } from '../../domain/entities/PromotionCode';
import config from '../config';

const isDevelopment = config.get<string>('NODE_ENV') === 'development';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.get<string>('postgres.host') || 'localhost',
  port: config.get<number>('postgres.port') || 5432,
  username: config.get<string>('postgres.user') || 'postgres',
  password: config.get<string>('postgres.password') || '',
  database: config.get<string>('postgres.database') || 'promotion_code_db',
  synchronize: config.get<boolean>('postgres.synchronize') ?? isDevelopment,
  logging: config.get<boolean>('postgres.logging') ?? isDevelopment,
  entities: [User, PromotionCode],
  migrations: [`${__dirname}/../../migrations/*.{ts,js}`],
  subscribers: [],
  ssl: config.get<string>('NODE_ENV') === 'production' ? { rejectUnauthorized: false } : false,
  extra: {
    max: config.get<number>('postgres.pool.max') || 100,
    min: config.get<number>('postgres.pool.min') || 10,
    idleTimeoutMillis: config.get<number>('postgres.pool.idleTimeoutMillis') || 30000,
    connectionTimeoutMillis: config.get<number>('postgres.pool.connectionTimeoutMillis') || 2000,
  },
  poolSize: config.get<number>('postgres.pool.max') || 100,
});

export const initializeDatabase = async (): Promise<void> => {
  try {
    console.log('Initializing TypeORM Data Source...');
    console.log(`Database: ${config.get<string>('postgres.database')}`);
    console.log(`Host: ${config.get<string>('postgres.host')}`);
    console.log(`Port: ${config.get<number>('postgres.port')}`);
    console.log(`User: ${config.get<string>('postgres.user')}`);

    await AppDataSource.initialize();
    console.log('TypeORM Data Source has been initialized!');
  } catch (error) {
    console.error('Error during TypeORM Data Source initialization:', error);
    console.error('Database configuration:', {
      database: config.get<string>('postgres.database'),
      host: config.get<string>('postgres.host'),
      port: config.get<number>('postgres.port'),
      user: config.get<string>('postgres.user'),
      ssl: config.get<string>('NODE_ENV') === 'production'
    });
    throw error;
  }
};

export const closeDatabase = async (): Promise<void> => {
  try {
    await AppDataSource.destroy();
    console.log('TypeORM Data Source has been closed!');
  } catch (error) {
    console.error('Error during TypeORM Data Source closure:', error);
  }
};

