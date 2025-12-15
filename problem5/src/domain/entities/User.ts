import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Email } from '../value-objects/Email';
import { Password } from '../value-objects/Password';
import { emailTransformer } from '../../infrastructure/database/transformers/EmailTransformer';
import { passwordTransformer } from '../../infrastructure/database/transformers/PasswordTransformer';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true, transformer: emailTransformer })
  email!: Email;

  @Column({ transformer: passwordTransformer })
  password!: Password;

  @Column()
  name!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

