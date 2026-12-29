import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { validateEnv } from './config/env.validation';
import { buildDataSourceOptions } from './database/typeorm.options';

/**
 * DataSource za TypeORM CLI (`npm run migration:*`) i seed (`npm run seed`).
 * Entiteti i migracije se učitavaju glob-om (database/typeorm.options.ts), pa
 * lista ne može da zaostane za entitetima (ranije je falio SimulationResult).
 */
dotenv.config();
const env = validateEnv(process.env);

export const AppDataSource = new DataSource(buildDataSourceOptions(env));
