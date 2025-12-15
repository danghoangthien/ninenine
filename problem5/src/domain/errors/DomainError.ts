export abstract class DomainError extends Error {
  abstract statusCode: number;
  
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export class NotFoundError extends DomainError {
  statusCode = 404;
}

export class ValidationError extends DomainError {
  statusCode = 400;
}

export class ConflictError extends DomainError {
  statusCode = 409;
}

export class UnauthorizedError extends DomainError {
  statusCode = 401;
}

export class ForbiddenError extends DomainError {
  statusCode = 403;
}

