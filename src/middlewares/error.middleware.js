import { AppError, parseMysqlError } from '../errors/index.js';
import { env } from '../config/env.js';

export function errorHandler(err, req, res, next) {
    // --- 1. Errores de body-parser (JSON inválido, body demasiado grande) ---
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({
            estado: false,
            found: false,
            message: 'JSON inválido en el cuerpo de la petición',
        });
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({
            estado: false,
            found: false,
            message: 'Cuerpo de la petición demasiado grande',
        });
    }

    // --- 2. Intentamos convertir errores de MySQL a AppError ---
    if (err.errno) {
        const mysqlError = parseMysqlError(err);
        if (mysqlError) {
            return res.status(mysqlError.statusCode).json({
                estado: false,
                found: false,
                message: mysqlError.message,
            });
        }
    }

    // --- 3. Errores operacionales que lanzamos nosotros ---
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            estado: false,
            found: false,
            message: err.message,
            ...(err.details && { details: err.details }),
        });
    }

    // --- 4. Error inesperado ---
    console.error('❌ Error no manejado:', err);

    res.status(500).json({
        estado: false,
        found: false,
        message: 'Error interno del servidor',
        ...(env.nodeEnv === 'development' && { stack: err.stack }),
    });
}

// Separado del errorHandler — maneja rutas que no existen
export function notFoundHandler(req, res) {
    res.status(404).json({
        estado: false,
        found: false,
        message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    });
}
