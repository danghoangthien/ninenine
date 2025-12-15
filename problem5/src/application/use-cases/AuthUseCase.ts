import { User } from '../../domain/entities/User';
import { IUserRepository } from '../../domain/repositories/IUserRepository';
import { AuthenticationService } from '../../domain/services/AuthenticationService';
import { RegisterDTO, LoginDTO, AuthResponseDTO } from '../dtos/AuthDTO';
import { ConflictError, UnauthorizedError } from '../../domain/errors/DomainError';
import { Email } from '../../domain/value-objects/Email';
import { Password } from '../../domain/value-objects/Password';

export class AuthUseCase {
  constructor(
    private userRepository: IUserRepository,
    private authService: AuthenticationService
  ) {}

  async register(dto: RegisterDTO): Promise<AuthResponseDTO> {
    const email = new Email(dto.email);
    const existingUser = await this.userRepository.findByEmail(email.getValue());
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const hashedPassword = await this.authService.hashPassword(dto.password);
    const password = Password.fromHashed(hashedPassword);

    const user = new User();
    user.email = email;
    user.password = password;
    user.name = dto.name;

    const savedUser = await this.userRepository.create(user);
    const token = this.authService.generateToken(savedUser);

    return {
      token,
      user: {
        id: savedUser.id,
        email: savedUser.email.getValue(),
        name: savedUser.name,
      },
    };
  }

  async login(dto: LoginDTO): Promise<AuthResponseDTO> {
    const email = new Email(dto.email);
    const user = await this.userRepository.findByEmail(email.getValue());
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValidPassword = await this.authService.comparePassword(dto.password, user.password.getValue());
    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const token = this.authService.generateToken(user);

    return {
      token,
      user: {
        id: user.id,
        email: user.email.getValue(),
        name: user.name,
      },
    };
  }
}

