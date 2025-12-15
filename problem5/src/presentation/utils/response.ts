import { Response } from 'express';

export class ApiResponse {
  static success(res: Response, data: any, statusCode = 200): Response {
    return res.status(statusCode).json({
      success: true,
      data,
    });
  }

  static error(res: Response, message: string, statusCode = 500, errors?: any): Response {
    return res.status(statusCode).json({
      success: false,
      error: message,
      ...(errors && { errors }),
    });
  }

  static paginated(
    res: Response,
    data: any[],
    total: number,
    page: number,
    limit: number
  ): Response {
    return res.json({
      success: true,
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  }
}

