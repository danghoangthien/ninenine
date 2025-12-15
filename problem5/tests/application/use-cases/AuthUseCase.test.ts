import { AuthUseCase } from '../../../src/application/use-cases/AuthUseCase';
import { AuthenticationService } from '../../../src/domain/services/AuthenticationService';
import { User } from '../../../src/domain/entities/User';
import { Email } from '../../../src/domain/value-objects/Email';
import { Password } from '../../../src/domain/value-objects/Password';
import { IUserRepository } from '../../../src/domain/repositories/IUserRepository';

describe('AuthUseCase - Happy Cases', () => {
  let authUseCase: AuthUseCase;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let authService: AuthenticationService;

  beforeEach(() => {
    mockUserRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    } as any;

    authService = new AuthenticationService('test-secret', '24h');
    authUseCase = new AuthUseCase(mockUserRepository, authService);
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const registerDTO = {
        email: 'test@example.com',
        password: 'Password123',
        name: 'Test User',
      };

      mockUserRepository.findByEmail.mockResolvedValue(null);
      
      const mockUser = new User();
      mockUser.id = 'user-id-123';
      mockUser.email = new Email('test@example.com');
      mockUser.password = Password.fromHashed('hashed-password');
      mockUser.name = 'Test User';
      
      mockUserRepository.create.mockResolvedValue(mockUser);

      const result = await authUseCase.register(registerDTO);

      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('user');
      expect(result.user.email).toBe('test@example.com');
      expect(result.user.name).toBe('Test User');
      expect(result.user.id).toBe('user-id-123');
      expect(mockUserRepository.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('login', () => {
    it('should login user with correct credentials', async () => {
      const loginDTO = {
        email: 'test@example.com',
        password: 'Password123',
      };

      const mockUser = new User();
      mockUser.id = 'user-id-123';
      mockUser.email = new Email('test@example.com');
      const hashedPassword = await authService.hashPassword('Password123');
      mockUser.password = Password.fromHashed(hashedPassword);
      mockUser.name = 'Test User';

      mockUserRepository.findByEmail.mockResolvedValue(mockUser);

      const result = await authUseCase.login(loginDTO);

      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('user');
      expect(result.user.email).toBe('test@example.com');
      expect(result.user.name).toBe('Test User');
      expect(mockUserRepository.findByEmail).toHaveBeenCalledTimes(1);
    });
  });
});


