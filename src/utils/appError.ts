export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly details: unknown = null
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Not found', details: unknown = null) {
    super(404, message, details);
    this.name = 'NotFoundError';
  }
}

export interface ValidationIssue {
  path: string;
  message: string;
}

export class ValidationError extends AppError {
  constructor(details: ValidationIssue[]) {
    super(400, 'Validation failed', details);
    this.name = 'ValidationError';
  }
}
