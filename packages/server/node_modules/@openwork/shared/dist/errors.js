export class AppError extends Error {
    code;
    status;
    constructor(code, message, status = 500) {
        super(message);
        this.code = code;
        this.status = status;
        this.name = "AppError";
    }
}
export class NotFoundError extends AppError {
    constructor(resource, id) {
        super("NOT_FOUND", `${resource} not found: ${id}`, 404);
        this.name = "NotFoundError";
    }
}
export class AuthError extends AppError {
    constructor(message = "Unauthorized") {
        super("AUTH_ERROR", message, 401);
        this.name = "AuthError";
    }
}
export class ForbiddenError extends AppError {
    constructor(message = "Forbidden") {
        super("FORBIDDEN", message, 403);
        this.name = "ForbiddenError";
    }
}
export class ConflictError extends AppError {
    constructor(message) {
        super("CONFLICT", message, 409);
        this.name = "ConflictError";
    }
}
//# sourceMappingURL=errors.js.map