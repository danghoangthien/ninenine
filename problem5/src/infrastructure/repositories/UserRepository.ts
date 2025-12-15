import { Repository } from 'typeorm';
import { AppDataSource } from '../database/DataSource';
import { User } from '../../domain/entities/User';
import { IUserRepository } from '../../domain/repositories/IUserRepository';

export class UserRepository implements IUserRepository {
  private repository: Repository<User>;

  constructor() {
    this.repository = AppDataSource.getRepository(User);
  }

  async findByEmail(email: string): Promise<User | null> {
    if (!email || email.trim() === '') {
      return null;
    }
    return this.repository.findOne({ where: { email: email.toLowerCase().trim() } });
  }

  async findById(id: string): Promise<User | null> {
    if (!id || id.trim() === '') {
      return null;
    }
    return this.repository.findOne({ where: { id } });
  }

  async create(user: User): Promise<User> {
    const newUser = this.repository.create(user);
    return this.repository.save(newUser);
  }

  async update(user: User): Promise<User> {
    return this.repository.save(user);
  }
}

