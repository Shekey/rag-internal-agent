export interface AuthValidationDetail {
  path: string;
  message: string;
}

export class AuthValidationError extends Error {
  constructor(
    message: string,
    public details: AuthValidationDetail[],
  ) {
    super(message);
    this.name = 'AuthValidationError';
  }
}
