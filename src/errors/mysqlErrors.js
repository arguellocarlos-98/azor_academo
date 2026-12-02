import { AppError } from './AppError.js';

export const MYSQL_ERRORS = {
  // Constraint violations
  ER_DUP_ENTRY:         1062,
  ER_NO_REFERENCED_ROW: 1452,
  ER_ROW_IS_REFERENCED: 1451,
  
  // Data validation
  ER_DATA_TOO_LONG:     1406,
  ER_TRUNCATED_WRONG_VALUE: 1292,
  ER_WRONG_VALUE_FOR_FIELD:  1366,
  
  // Connection & access
  ER_ACCESS_DENIED:     1045,
  ER_UNKNOWN_DATABASE:  1049,
  ER_NO_SUCH_TABLE:     1146,
  
  // Syntax & parsing
  ER_PARSE_ERROR:       1064,
  ER_SYNTAX_ERROR:      1149,
};

export class DatabaseError extends AppError {
  constructor(message, statusCode = 500, originalError = null) {
    super(message, statusCode);
    this.originalError = originalError;
    this.errno = originalError?.errno;
  }
}

const FK_LABELS = {
  codigoCliente: 'cliente',
  codigoCaja: 'caja',
  codigoProfesional: 'profesional',
  codigoTurno: 'turno',
  codigoUsuario: 'usuario',
  codigoServicio: 'servicio',
  codigoPaquete: 'paquete',
  codigoProducto: 'producto',
  codigoGiftcard: 'giftcard',
  codigoVenta: 'venta',
};

/**
 * Extrae la columna que viola una llave foránea del mensaje de MySQL
 * y devuelve un mensaje legible. Ej:
 * "... FOREIGN KEY (`codigoTurno`) REFERENCES ..." -> "No existe el turno referenciado (codigoTurno)"
 */
function parseForeignKeyError(err) {
  const message = err?.sqlMessage ?? err?.message ?? '';
  const match = message.match(/FOREIGN KEY\s*\(\s*`?([^`) ]+)`?\s*\)/i);
  if (!match) return null;
  const column = match[1];
  const label = FK_LABELS[column];
  return label ? `No existe el ${label} referenciado (${column})` : `No existe el registro referenciado (${column})`;
}

export function parseMysqlError(err) {
  // Errores de conexión
  if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR') {
    return new DatabaseError(
      'Conexión a la base de datos perdida',
      503,
      err
    );
  }

  if (err.code === 'PROTOCOL_ENQUEUE_AFTER_DESTROY') {
    return new DatabaseError(
      'La conexión fue cerrada',
      503,
      err
    );
  }

  if (err.code === 'ER_CON_COUNT_ERROR') {
    return new DatabaseError(
      'Demasiadas conexiones a la base de datos',
      503,
      err
    );
  }

  if (err.code === 'ETIMEDOUT' || err.code === 'ESOCKETTIMEDOUT') {
    return new DatabaseError(
      'Timeout: la base de datos no responde',
      504,
      err
    );
  }

  // Errores de constraints
  if (err.errno === MYSQL_ERRORS.ER_DUP_ENTRY) {
    return new DatabaseError('Ya existe un registro con ese valor único', 409, err);
  }

  if (err.errno === MYSQL_ERRORS.ER_NO_REFERENCED_ROW) {
    return new DatabaseError(parseForeignKeyError(err) || 'El registro referenciado no existe', 400, err);
  }

  if (err.errno === MYSQL_ERRORS.ER_ROW_IS_REFERENCED) {
    return new DatabaseError('No se puede eliminar, el registro está siendo usado', 409, err);
  }

  // Errores de datos
  if (err.errno === MYSQL_ERRORS.ER_DATA_TOO_LONG) {
    return new DatabaseError('Uno de los valores enviados es demasiado largo', 400, err);
  }

  if (err.errno === MYSQL_ERRORS.ER_TRUNCATED_WRONG_VALUE || 
      err.errno === MYSQL_ERRORS.ER_WRONG_VALUE_FOR_FIELD) {
    return new DatabaseError('Formato de dato inválido', 400, err);
  }

  // Errores de acceso
  if (err.errno === MYSQL_ERRORS.ER_ACCESS_DENIED) {
    return new DatabaseError('Credenciales de acceso a BD inválidas', 500, err);
  }

  if (err.errno === MYSQL_ERRORS.ER_UNKNOWN_DATABASE) {
    return new DatabaseError('Base de datos no existe', 500, err);
  }

  if (err.errno === MYSQL_ERRORS.ER_NO_SUCH_TABLE) {
    return new DatabaseError('Tabla no existe en la base de datos', 500, err);
  }

  return null;
};