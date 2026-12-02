-- ============================================================
-- Warehouse Reparto — esquema del módulo de autenticación (refresh_token)
-- MariaDB 10.4
-- ============================================================

-- Tabla de refresh tokens.
-- Se guarda SOLO el hash SHA-256 (64 chars hex) del token; nunca el token en claro.
CREATE TABLE `refresh_tokens` (
  `codigoToken` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `codigoUsuario` int(11) NOT NULL,
  `token_hash` char(64) NOT NULL,
  `family_id` char(36) NOT NULL,
  `revoked` tinyint(1) NOT NULL DEFAULT 0,
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`codigoToken`),
  UNIQUE KEY `uq_token_hash` (`token_hash`),
  KEY `idx_usuario` (`codigoUsuario`),
  KEY `idx_family` (`family_id`),
  CONSTRAINT `fk_usuaros_tokens_codigoUsuario` FOREIGN KEY (`codigoUsuario`) REFERENCES `usuarios` (`codigoUsuario`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_spanish_ci;