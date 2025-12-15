import { Request, Response } from 'express';
import { AuthUseCase } from '../../application/use-cases/AuthUseCase';
import { RegisterDTO, LoginDTO } from '../../application/dtos/AuthDTO';
import { ApiResponse } from '../utils/response';

export class AuthController {
  constructor(private authUseCase: AuthUseCase) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const dto: RegisterDTO = req.body;
    const result = await this.authUseCase.register(dto);
    ApiResponse.success(res, result, 201);
  };

  login = async (req: Request, res: Response): Promise<void> => {
    const dto: LoginDTO = req.body;
    const result = await this.authUseCase.login(dto);
    ApiResponse.success(res, result);
  };
}

