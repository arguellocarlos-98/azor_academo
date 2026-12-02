import pool from '../config/db.js';
import { poolMonitor } from '../config/db.js';
import { logger } from '../utils/logger.js';
import { parseMysqlError } from '../errors/mysqlErrors.js';

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 100;

/**
 * Valida que los parámetros no sean valores peligrosos
 */
function validateParams(params) {
  if (!Array.isArray(params)) {
    throw new Error('Los parámetros deben ser un array');
  }
  // Verifica que no haya undefined (null sí es permitido)
  for (const param of params) {
    if (param === undefined) {
      throw new Error('Parámetros no pueden ser undefined');
    }
  }
}

/**
 * Espera un tiempo antes de reintentar
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Determina si un error es retryable
 */
function isRetryableError(err) {
  const retryableCodes = [
    'PROTOCOL_CONNECTION_LOST',
    'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
    'ETIMEDOUT',
    'ESOCKETTIMEDOUT',
    'EADDRNOTAVAIL'
  ];
  return retryableCodes.includes(err.code);
}

/**
 * Ejecuta un callback con retry logic automático
 */
async function executeWithRetry(operation, operationName, maxRetries = MAX_RETRIES) {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const startTime = Date.now();
    try {
      const result = await operation();
      const duration = Date.now() - startTime;
      
      poolMonitor.recordQuery(duration, true);
      if (duration > 1000) {
        logger.warn(`Consulta lenta detectada: ${operationName} (${duration}ms)`);
      }
      
      return result;
    } catch (err) {
      lastError = err;
      const duration = Date.now() - startTime;
      poolMonitor.recordQuery(duration, false);
      
      if (isRetryableError(err) && attempt < maxRetries) {
        logger.warn(`${operationName} falló en intento ${attempt}/${maxRetries}`, {
          code: err.code,
          message: err.message,
        });
        await delay(RETRY_DELAY_MS * attempt);
        continue;
      }
      
      break;
    }
  }
  
  throw lastError;
}

/**
 * Ejecuta un Stored Procedure y devuelve múltiples filas.
 * Los SPs en MySQL devuelven el resultado como result[0].
 *
 * @param {string} sql        - Ej: "CALL sp_getUsuarios()"
 * @param {any[]}  params     - Parámetros del SP
 * @param {import('mysql2/promise').PoolConnection} [conn] - Conexión manual (para transacciones)
 * @returns {Promise<{ found: boolean, data: any[] }>}
 */
export async function spList(sql, params = [], conn = null) {
  try {
    validateParams(params);
    
    const result = await executeWithRetry(
      async () => {
        const [result] = await (conn ?? pool).query(sql, params);
        return result;
      },
      `spList: ${sql.substring(0, 50)}`
    );
    
    // MySQL devuelve el ResultSet del SP en result[0]
    const rows = Array.isArray(result[0]) ? result[0] : result;
    return { found: rows.length > 0, data: rows };
  } catch (err) {
    const dbError = parseMysqlError(err);
    if (dbError) {
      logger.error(`Database error en spList`, { sql, error: dbError.message });
      throw dbError;
    }
    logger.error(`Unexpected error en spList`, { sql, message: err.message });
    throw err;
  }
}

/**
 * Ejecuta un SP y devuelve una sola fila (o null si no hay resultado).
 */
export async function spSingle(sql, params = [], conn = null) {
  try {
    validateParams(params);
    
    const { data } = await spList(sql, params, conn);
    return { found: data.length > 0, data: data[0] ?? null };
  } catch (err) {
    logger.error(`Error en spSingle`, { sql, message: err.message });
    throw err;
  }
}

/**
 * Ejecuta un SP de modificación (INSERT/UPDATE/DELETE).
 * Devuelve affectedRows e insertId.
 */
export async function spExec(sql, params = [], conn = null) {
  try {
    validateParams(params);
    
    const result = await executeWithRetry(
      async () => {
        const [result] = await (conn ?? pool).query(sql, params);
        return result;
      },
      `spExec: ${sql.substring(0, 50)}`
    );
    
    return {
      found:        (result.affectedRows ?? 0) > 0,
      affectedRows: result.affectedRows ?? 0,
      insertId:     result.insertId     ?? null,
    };
  } catch (err) {
    const dbError = parseMysqlError(err);
    if (dbError) {
      logger.error(`Database error en spExec`, { sql, error: dbError.message });
      throw dbError;
    }
    logger.error(`Unexpected error en spExec`, { sql, message: err.message });
    throw err;
  }
}

/**
 * Ejecuta una consulta SQL parametrizada (placeholders `?`) y devuelve múltiples filas.
 * A diferencia de spList, no hay result-set de stored procedure: las filas llegan directo.
 *
 * @param {string} sql
 * @param {any[]}  params
 * @param {import('mysql2/promise').PoolConnection} [conn]
 * @returns {Promise<{ found: boolean, data: any[] }>}
 */
export async function queryList(sql, params = [], conn = null) {
  try {
    validateParams(params);

    const result = await executeWithRetry(
      async () => {
        const [rows] = await (conn ?? pool).query(sql, params);
        return rows;
      },
      `queryList: ${sql.substring(0, 50)}`
    );

    const rows = Array.isArray(result) ? result : [];
    return { found: rows.length > 0, data: rows };
  } catch (err) {
    const dbError = parseMysqlError(err);
    if (dbError) {
      logger.error(`Database error en queryList`, { sql, error: dbError.message });
      throw dbError;
    }
    logger.error(`Unexpected error en queryList`, { sql, message: err.message });
    throw err;
  }
}

/**
 * Ejecuta una consulta SQL parametrizada y devuelve una sola fila (o null).
 */
export async function querySingle(sql, params = [], conn = null) {
  try {
    validateParams(params);

    const { data } = await queryList(sql, params, conn);
    return { found: data.length > 0, data: data[0] ?? null };
  } catch (err) {
    logger.error(`Error en querySingle`, { sql, message: err.message });
    throw err;
  }
}

/**
 * Ejecuta una consulta SQL parametrizada de modificación (INSERT/UPDATE/DELETE).
 * Devuelve affectedRows e insertId.
 */
export async function queryExec(sql, params = [], conn = null) {
  try {
    validateParams(params);

    const result = await executeWithRetry(
      async () => {
        const [result] = await (conn ?? pool).query(sql, params);
        return result;
      },
      `queryExec: ${sql.substring(0, 50)}`
    );

    return {
      found:        (result.affectedRows ?? 0) > 0,
      affectedRows: result.affectedRows ?? 0,
      insertId:     result.insertId     ?? null,
    };
  } catch (err) {
    const dbError = parseMysqlError(err);
    if (dbError) {
      logger.error(`Database error en queryExec`, { sql, error: dbError.message });
      throw dbError;
    }
    logger.error(`Unexpected error en queryExec`, { sql, message: err.message });
    throw err;
  }
}

/**
 * Ejecuta un callback dentro de una transacción.
 * Si el callback lanza un error, hace rollback automático.
 *
 * Uso:
 *   await withTransaction(async (conn) => {
 *     await spExec('CALL sp_uno(?)', [1], conn);
 *     await spExec('CALL sp_dos(?)', [2], conn);
 *   });
 */
export async function withTransaction(callback) {
  const conn = await pool.getConnection();
  const transactionId = Math.random().toString(36).substring(7);
  
  try {
    logger.debug(`Transaccion iniciada: ${transactionId}`);
    await conn.beginTransaction();
    
    const result = await callback(conn);
    
    await conn.commit();
    logger.debug(`Transaccion completada: ${transactionId}`);
    return result;
  } catch (err) {
    logger.warn(`Transaccion revertida: ${transactionId}`, { message: err.message });
    await conn.rollback();
    throw err; // Re-lanzamos para que el controller lo maneje
  } finally {
    conn.release(); // Siempre se libera, haya o no error
  }
}