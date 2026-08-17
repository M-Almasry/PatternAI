export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 400, code = "BAD_REQUEST") {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function handleApiError(error: unknown): { error: string; code: string; status: number } {
  if (error instanceof AppError) {
    return {
      error: error.message,
      code: error.code,
      status: error.statusCode,
    };
  }

  if (error instanceof Error) {
    return {
      error: error.message,
      code: "INTERNAL_ERROR",
      status: 500,
    };
  }

  return {
    error: "حدث خطأ غير متوقع",
    code: "UNKNOWN_ERROR",
    status: 500,
  };
}
