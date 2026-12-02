-- ============================================================
-- Warehouse Reparto — esquema del módulo de usuarios
-- MariaDB 10.4
-- ============================================================

CREATE TABLE `usuarios` (
  `codigoUsuario` bigint(20) NOT NULL AUTO_INCREMENT,
  `codigoFacultad` bigint(20) DEFAULT NULL,
  `cinUsuario` varchar(85) COLLATE utf8_spanish_ci DEFAULT 'CIN/RUC',
  `razonSocial` varchar(85) COLLATE utf8_spanish_ci DEFAULT 'Razón Social',
  `telefonoUsuario` varchar(85) COLLATE utf8_spanish_ci DEFAULT '(0000) 000-000',
  `direccionUsuario` varchar(85) COLLATE utf8_spanish_ci DEFAULT 'Sin direccion',
  `correoUsuario` varchar(85) COLLATE utf8_spanish_ci DEFAULT 'correo@email.com',
  `nicknameUsuario` varchar(85) COLLATE utf8_spanish_ci DEFAULT 'Usuario',
  `passwordUsuario` varchar(255) COLLATE utf8_spanish_ci DEFAULT NULL,
  `cargoUsuario` varchar(85) COLLATE utf8_spanish_ci DEFAULT 'Cajero',
  `estadoUsuario` tinyint(1) DEFAULT 1,
  `fechaInsercion` timestamp NULL DEFAULT current_timestamp(),
  `fechaEdicion` datetime DEFAULT NULL,
  `fechaEliminacion` datetime DEFAULT NULL,
  `usuarioInsercion` bigint(20) DEFAULT 1,
  `usuarioEdicion` bigint(20) DEFAULT NULL,
  `usuarioEliminacion` bigint(20) DEFAULT NULL,
  PRIMARY KEY (`codigoUsuario`),
  KEY `fk_facultades_usuarios_1` (`codigoFacultad`),
  CONSTRAINT `fk_facultades_usuarios_1` FOREIGN KEY (`codigoFacultad`) REFERENCES `facultades` (`codigoFacultad`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci

-- Si la tabla ya existe, agregar el índice único de login:
-- ALTER TABLE `Usuarios` ADD UNIQUE KEY `uq_loginUsuario` (`loginUsuario`);