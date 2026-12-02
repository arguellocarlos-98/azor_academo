CREATE TABLE `facultades` (
  `codigoFacultad` bigint(20) NOT NULL AUTO_INCREMENT,
  `codigoUniversidad` bigint(20) NOT NULL,
  `nombreFacultad` varchar(85) COLLATE utf8_spanish_ci NOT NULL DEFAULT 'Facultad',
  `telefonoFacultad` varchar(85) COLLATE utf8_spanish_ci NOT NULL DEFAULT 'Telefono',
  `direccionFacultad` varchar(85) COLLATE utf8_spanish_ci NOT NULL DEFAULT 'Direccion',
  `correoFacultad` varchar(85) COLLATE utf8_spanish_ci NOT NULL DEFAULT 'Correo',
  `logoFacultad` varchar(85) COLLATE utf8_spanish_ci NOT NULL DEFAULT 'null.png',
  `estadoFacultad` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`codigoFacultad`),
  KEY `fk_universidades_facultades_1` (`codigoUniversidad`),
  CONSTRAINT `fk_universidades_facultades_1` FOREIGN KEY (`codigoUniversidad`) REFERENCES `universidades` (`codigoUniversidad`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8 COLLATE=utf8_spanish_ci