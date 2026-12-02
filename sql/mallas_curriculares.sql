CREATE TABLE `mallas_curriculares` (
  `codigoMalla` bigint(20) NOT NULL AUTO_INCREMENT,
  `codigoCarrera` bigint(20) DEFAULT NULL,
  `codigoCurso` bigint(20) DEFAULT NULL,
  `cursoLectivo` year(4) DEFAULT NULL,
  `estadoMalla` tinyint(1) NOT NULL DEFAULT 1,
  `fechaInsercion` timestamp NULL DEFAULT current_timestamp(),
  `fechaEdicion` datetime DEFAULT NULL,
  `fechaEliminacion` datetime DEFAULT NULL,
  `usuarioInsercion` bigint(20) DEFAULT NULL,
  `usuarioEdicion` bigint(20) DEFAULT NULL,
  `usuarioEliminacion` bigint(20) DEFAULT NULL,
  PRIMARY KEY (`codigoMalla`),
  KEY `fk_carreras_mallas_curriculares_1` (`codigoCarrera`),
  KEY `fk_cursos_mallas_curriculares_codigoCurso` (`codigoCurso`),
  CONSTRAINT `fk_carreras_mallas_curriculares_1` FOREIGN KEY (`codigoCarrera`) REFERENCES `carreras` (`codigoCarrera`),
  CONSTRAINT `fk_cursos_mallas_curriculares_codigoCurso` FOREIGN KEY (`codigoCurso`) REFERENCES `cursos` (`codigoCurso`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci

CREATE TABLE `detalles_mallas` (
  `codigoDetalleMalla` bigint(20) NOT NULL AUTO_INCREMENT,
  `codigoMalla` bigint(20) NOT NULL,
  `codigoDocente` bigint(20) DEFAULT NULL,
  `codigoMateria` bigint(20) DEFAULT NULL,
  `estadoDetalleMalla` tinyint(1) DEFAULT 1,
  `fechaInsercion` timestamp NULL DEFAULT current_timestamp(),
  `usuarioInsercion` bigint(20) DEFAULT NULL,
  PRIMARY KEY (`codigoDetalleMalla`),
  KEY `fk_mallas_curriculares_1` (`codigoMalla`),
  KEY `fk_materias_1` (`codigoMateria`),
  KEY `fk_docentes_mallas_curriculares_codigoDocente1` (`codigoDocente`),
  CONSTRAINT `fk_docentes_mallas_curriculares_codigoDocente1` FOREIGN KEY (`codigoDocente`) REFERENCES `docentes` (`codigoDocente`),
  CONSTRAINT `fk_mallas_curriculares_1` FOREIGN KEY (`codigoMalla`) REFERENCES `mallas_curriculares` (`codigoMalla`),
  CONSTRAINT `fk_materias_1` FOREIGN KEY (`codigoMateria`) REFERENCES `materias` (`codigoMateria`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci