export class AppError extends Error {
    /**
     * @param {string} message   - Mensaje legible para el cliente
     * @param {number} statusCode - Código HTTP (400, 401, 404, 500, etc.)
     * @param {any}   [details]  - Info extra opcional (campos inválidos, etc.)
     */
    constructor(message, statusCode = 500, details = null) {
        super(message);
        this.name = 'AppError';
        this.statusCode = statusCode;
        this.details = details;

        // Mantiene el stack trace correcto en V8
        Error.captureStackTrace(this, this.constructor);
    }
};