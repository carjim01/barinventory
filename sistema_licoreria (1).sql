-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 05-09-2025 a las 20:15:13
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `sistema_licoreria`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cliente`
--

CREATE TABLE `cliente` (
  `id_cliente` int(11) NOT NULL,
  `nombre` varchar(100) DEFAULT NULL,
  `cedula` varchar(20) DEFAULT NULL,
  `contacto` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `cliente`
--

INSERT INTO `cliente` (`id_cliente`, `nombre`, `cedula`, `contacto`) VALUES
(1, 'juan sena', '1111', 'juan@gmail.com1'),
(4, 'karlos ', '55446', '2325458'),
(8, 'daniel', '4569874', '1234567891'),
(10, 'karloss', '45647455', '20214599'),
(17, 'abby', '45789654', '3214569874'),
(20, 'junior rozooo', '12587455', '5741124'),
(22, 'admin prueba', '11223366', '547887'),
(23, 'juniorp prueba', NULL, ''),
(42, 'checho', '00033254', '5744410'),
(44, 'el nene', '1193568900', '31117190929'),
(45, 'silvestre', '11344', 'josuem@gmail.com'),
(49, 'sebas el roba novia', '1003391373', '3219414171'),
(51, 'carlos andres', '1007582079', 'carandjimcol13@gmail.com'),
(53, 'yenifer sanchez', '10000078', '3199888888'),
(56, 'stiven orjuela', '1003275550', '3148882510'),
(57, 'jesus alberto ', '1062809108', '3209951462');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_orden`
--

CREATE TABLE `detalle_orden` (
  `id_detalle_orden` int(11) NOT NULL,
  `id_orden` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `precio_unitario` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `detalle_ventas`
--

CREATE TABLE `detalle_ventas` (
  `id_detalle_venta` int(11) NOT NULL,
  `id_venta` int(11) NOT NULL,
  `id_producto` int(11) NOT NULL,
  `cantidad` int(11) DEFAULT NULL,
  `precio_unitario` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `detalle_ventas`
--

INSERT INTO `detalle_ventas` (`id_detalle_venta`, `id_venta`, `id_producto`, `cantidad`, `precio_unitario`) VALUES
(11, 18, 3, 5, 50000.00),
(12, 19, 3, 1, 50000.00),
(13, 20, 3, 1, 50000.00),
(15, 22, 3, 1, 50000.00),
(22, 29, 6, 2, 3000.00),
(23, 29, 3, 5, 50000.00),
(26, 32, 3, 4, 50000.00),
(27, 33, 3, 1, 50000.00),
(28, 34, 3, 1, 50000.00),
(51, 57, 3, 1, 50000.00),
(56, 61, 6, 1, 3000.00),
(57, 62, 3, 1, 50000.00),
(61, 66, 3, 11, 50000.00),
(64, 68, 3, 58, 50000.00),
(66, 70, 3, 1, 50000.00),
(69, 73, 78, 1, 1000.00),
(78, 82, 2147483647, 10, 5000.00),
(79, 83, 3, 120, 50000.00),
(80, 84, 3, 1, 50000.00),
(81, 85, 3, 1, 50000.00),
(82, 86, 789, 1, 60000.00),
(83, 87, 2, 4545, 5000.00),
(84, 88, 456, 120, 55000.00),
(85, 89, 10, 100, 60000.00),
(86, 90, 10, 10, 60000.00),
(87, 91, 2, 1, 5000.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `inventario`
--

CREATE TABLE `inventario` (
  `id_inventario` int(11) NOT NULL,
  `id_producto` int(11) DEFAULT NULL,
  `cantidad_disponible` int(11) DEFAULT NULL,
  `alerta_stock` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `orden_compra`
--

CREATE TABLE `orden_compra` (
  `id_orden` int(11) NOT NULL,
  `fecha` date DEFAULT NULL,
  `id_proveedor` int(11) DEFAULT NULL,
  `estado` enum('pendiente','completada','cancelada') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `producto`
--

CREATE TABLE `producto` (
  `id_producto` int(11) NOT NULL,
  `nombre` varchar(100) DEFAULT NULL,
  `categoria` text DEFAULT NULL,
  `precio` decimal(10,2) DEFAULT NULL,
  `cantidad` int(11) DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `producto`
--

INSERT INTO `producto` (`id_producto`, `nombre`, `categoria`, `precio`, `cantidad`, `fecha_vencimiento`) VALUES
(2, 'CLUB COLOMBIA ', 'CERVEZA', 5000.00, 499, '2026-09-03'),
(3, 'AGUARDIENTE AMARILLO 1L', 'RON', 50000.00, 6000, NULL),
(6, 'AGUILA LITE ', 'CERVEZA', 3000.00, 96, NULL),
(10, 'RON CALDAS ', 'CERVEZA', 60000.00, 2890, '2026-08-06'),
(25, 'SELLO ROJO', 'RON', 70000.00, 1000, NULL),
(78, 'MEDELLIN ', 'RON', 70000.00, 600, NULL),
(147, 'NATIVA', 'CERVEZA', 3000.00, 1000, NULL),
(200, 'COSTEÑITA', 'CERVEZA', 2500.00, 10000, NULL),
(456, 'BLACK AND WRITE', 'WISKI', 55000.00, 380, NULL),
(589, 'AGUARDIENTE ROJO 1L', 'RON', 55000.00, 450, NULL),
(789, 'AGUARDIENTE VERDE 1L', 'RON', 60000.00, 299, '0000-00-00'),
(45666, 'DON JULIO', 'RON', 210000.00, 2000, NULL),
(2147483647, 'POKER LITE', 'CERVEZA', 5000.00, 2000, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `proveedor`
--

CREATE TABLE `proveedor` (
  `id_proveedor` int(11) NOT NULL,
  `nombre` varchar(100) DEFAULT NULL,
  `contacto` varchar(100) DEFAULT NULL,
  `direccion` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `registro_actividades`
--

CREATE TABLE `registro_actividades` (
  `id_actividad` int(11) NOT NULL,
  `usuario` varchar(255) NOT NULL,
  `accion` varchar(255) NOT NULL,
  `fecha` datetime NOT NULL,
  `detalles` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `registro_actividades`
--

INSERT INTO `registro_actividades` (`id_actividad`, `usuario`, `accion`, `fecha`, `detalles`) VALUES
(1, 'andres Jiménez ', 'actualizar_cliente', '2025-09-03 15:24:41', 'Actualizó cliente ID 8 a daniel'),
(2, 'andres Jiménez ', 'registrar_venta', '2025-09-03 15:33:38', 'Registró venta ID 88 por $6600000'),
(3, 'carlos andres', 'registrar_producto', '2025-09-03 16:05:18', 'Registró producto Aguardiente Verde (ID: 5)'),
(4, 'carlos andres', 'registrar_producto', '2025-09-03 16:06:00', 'Registró producto DON JULIO (ID: 45666)'),
(5, 'carlos andres', 'actualizar_producto', '2025-09-03 16:06:27', 'Actualizó producto ID 45666 a DON JULIO'),
(6, 'carlos andres', 'actualizar_producto', '2025-09-03 16:06:30', 'Actualizó producto ID 45666 a DON JULIO'),
(7, 'carlos andres', 'actualizar_producto', '2025-09-03 16:06:44', 'Actualizó producto ID 45666 a DON JULIO'),
(8, 'carlos andres', 'actualizar_producto', '2025-09-03 16:07:10', 'Actualizó producto ID 45666 a DON JULIO'),
(9, 'carlos andres', 'actualizar_producto', '2025-09-03 16:07:11', 'Actualizó producto ID 45666 a DON JULIO'),
(10, 'carlos andres', 'actualizar_producto', '2025-09-03 16:07:11', 'Actualizó producto ID 45666 a DON JULIO'),
(11, 'carlos andres', 'actualizar_producto', '2025-09-03 16:07:12', 'Actualizó producto ID 45666 a DON JULIO'),
(12, 'carlos andres', 'actualizar_producto', '2025-09-03 16:07:12', 'Actualizó producto ID 45666 a DON JULIO'),
(13, 'carlos andres', 'registrar_producto', '2025-09-03 16:15:30', 'Registró producto NATIVA (ID: 147)'),
(14, 'carlos andres', 'eliminar_producto', '2025-09-03 16:15:50', 'Eliminó producto ID 5'),
(15, 'carlos andres', 'actualizar_producto', '2025-09-03 16:25:38', 'Actualizó producto ID 2 a CLUB COLOMBIA 2'),
(16, 'andres Jiménez ', 'registrar_venta', '2025-09-03 16:27:03', 'Registró venta ID 89 por $6000000'),
(17, 'carlos andres', 'actualizar_producto', '2025-09-03 17:06:37', 'Actualizó producto ID 2 a CLUB COLOMBIA 2'),
(18, 'carlos andres', 'registrar_producto', '2025-09-03 17:09:02', 'Registró producto AGUARDIENTE ROJO 1L (ID: 589)'),
(19, 'carlos andres', 'actualizar_producto', '2025-09-03 17:13:17', 'Actualizó producto ID 2147483647 a POKER LITE'),
(20, 'carlos andres', 'actualizar_producto', '2025-09-03 17:20:09', 'Actualizó producto ID 2 a CLUB COLOMBIA '),
(21, 'carlos andres', 'actualizar_producto', '2025-09-03 17:57:22', 'Actualizó producto ID 2 a CLUB COLOMBIA '),
(22, 'carlos andres', 'actualizar_producto', '2025-09-03 17:57:24', 'Actualizó producto ID 2 a CLUB COLOMBIA '),
(23, 'carlos andres', 'actualizar_producto', '2025-09-03 18:23:26', 'Actualizó producto ID 2 a CLUB COLOMBIA '),
(24, 'carlos andres', 'actualizar_producto', '2025-09-03 18:24:21', 'Actualizó producto ID 45666 a DON JULIO'),
(25, 'carlos andres', 'actualizar_producto', '2025-09-03 18:24:23', 'Actualizó producto ID 45666 a DON JULIO'),
(26, 'carlos andres', 'actualizar_producto', '2025-09-03 18:24:35', 'Actualizó producto ID 45666 a DON JULIO'),
(27, 'carlos andres', 'actualizar_producto', '2025-09-03 18:25:40', 'Actualizó producto ID 2147483647 a POKER LITE'),
(28, 'carlos andres', 'actualizar_producto', '2025-09-03 18:25:46', 'Actualizó producto ID 2147483647 a POKER LITE'),
(29, 'andres Jiménez ', 'registrar_venta', '2025-09-04 08:34:40', 'Registró venta ID 90 por $600000'),
(30, 'carlos andres', 'actualizar_producto', '2025-09-04 08:35:59', 'Actualizó producto ID 2 a CLUB COLOMBIA '),
(31, 'carlos andres', 'actualizar_producto', '2025-09-04 09:41:10', 'Actualizó producto ID 2147483647 a POKER LITE'),
(32, 'carlos andres', 'registrar_producto', '2025-09-04 10:13:10', 'Registró producto SELLO ROJO (ID: 25)'),
(33, 'carlos andres', 'actualizar_producto', '2025-09-04 10:13:32', 'Actualizó producto ID 25 a SELLO ROJO'),
(34, 'carlos andres', 'actualizar_producto', '2025-09-04 10:46:25', 'Actualizó producto ID 3 a AGUARDIENTE AMARILLO 1L'),
(35, 'carlos andres', 'actualizar_producto', '2025-09-04 10:46:42', 'Actualizó producto ID 78 a MEDELLIN '),
(36, 'andres Jiménez ', 'registrar_venta', '2025-09-04 14:47:10', 'Registró venta ID 91 por $5000'),
(37, 'carlos andres', 'registrar_producto', '2025-09-05 09:16:24', 'Registró producto COSTEÑITA (ID: 200)'),
(38, 'carlos andres', 'actualizar_producto', '2025-09-05 09:16:50', 'Actualizó producto ID 147 a NATIVA');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuario`
--

CREATE TABLE `usuario` (
  `id_usuario` int(11) NOT NULL,
  `nombre` varchar(45) DEFAULT NULL,
  `correo_electronico` varchar(100) DEFAULT NULL,
  `contrasena` varchar(255) DEFAULT NULL,
  `rol` enum('admin','empleado') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `usuario`
--

INSERT INTO `usuario` (`id_usuario`, `nombre`, `correo_electronico`, `contrasena`, `rol`) VALUES
(1, 'josue', 'admin@gmail.com', '123', 'admin'),
(3, 'gisella', 'gisella@gmail.com', '123', 'empleado'),
(4, 'josue', 'josue@gmail.com', '123', 'empleado'),
(7, 'carlos andres', 'carandjimcol13@gmail.com', '1234', 'admin'),
(8, 'junior rozo', 'junior@gmail.com', '5555', 'empleado'),
(9, 'andres Jiménez ', 'thecarlosand@gmail.com', 'Cara0103', 'empleado');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `ventas`
--

CREATE TABLE `ventas` (
  `id_venta` int(11) NOT NULL,
  `fecha` date DEFAULT NULL,
  `id_cliente` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `total` decimal(10,2) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `ventas`
--

INSERT INTO `ventas` (`id_venta`, `fecha`, `id_cliente`, `id_usuario`, `total`) VALUES
(9, '2025-04-02', 1, 4, 5000.00),
(12, '2025-04-02', 4, 4, 3000.00),
(14, '2025-04-02', 4, 4, 17776.00),
(18, '2025-04-02', 1, 4, 250000.00),
(19, '2025-04-02', 1, 4, 50000.00),
(20, '2025-04-02', 8, 4, 50000.00),
(21, '2025-04-02', 1, 4, 8888.00),
(22, '2025-04-10', 10, 4, 50000.00),
(29, '2025-05-15', 17, 3, 256000.00),
(32, '2025-05-15', 20, 4, 200000.00),
(33, '2025-05-22', 22, 4, 50000.00),
(34, '2025-05-22', 23, 4, 50000.00),
(44, '2025-05-22', 1, 4, 1000.00),
(57, '2025-06-16', 49, 4, 50000.00),
(60, '2025-07-03', 53, 4, 90000.00),
(61, '2025-07-03', 53, 4, 93000.00),
(62, '2025-07-19', 1, 4, 50000.00),
(64, '2025-07-30', 1, 4, 122000.00),
(65, '2025-07-30', 1, 8, 8888.00),
(66, '2025-07-30', 1, 4, 623000.00),
(68, '2025-08-06', 49, 9, 2900000.00),
(70, '2025-08-08', 1, 9, 50000.00),
(71, '2025-08-08', 1, 9, 8888.00),
(72, '2025-08-08', 1, 9, 8888.00),
(73, '2025-08-08', 4, 9, 1000.00),
(74, '2025-08-08', 1, 9, 90000.00),
(75, '2025-08-08', 1, 9, 8888.00),
(78, '2025-08-08', 1, 9, 8888.00),
(79, '2025-08-30', 49, 9, 88880.00),
(80, '2025-08-30', 56, 9, 675000.00),
(82, '2025-09-02', 1, 9, 50000.00),
(83, '2025-09-02', 57, 9, 6000000.00),
(84, '2025-09-02', 1, 9, 50000.00),
(85, '2025-09-02', 1, 4, 50000.00),
(86, '2025-09-02', 1, 4, 60000.00),
(87, '2025-09-03', 17, 9, 22725000.00),
(88, '2025-09-03', 42, 9, 6600000.00),
(89, '2025-09-03', 49, 9, 6000000.00),
(90, '2025-09-04', 57, 9, 600000.00),
(91, '2025-09-04', 1, 9, 5000.00);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `cliente`
--
ALTER TABLE `cliente`
  ADD PRIMARY KEY (`id_cliente`);

--
-- Indices de la tabla `detalle_orden`
--
ALTER TABLE `detalle_orden`
  ADD PRIMARY KEY (`id_detalle_orden`),
  ADD KEY `id_orden` (`id_orden`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indices de la tabla `detalle_ventas`
--
ALTER TABLE `detalle_ventas`
  ADD PRIMARY KEY (`id_detalle_venta`),
  ADD KEY `id_venta` (`id_venta`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indices de la tabla `inventario`
--
ALTER TABLE `inventario`
  ADD PRIMARY KEY (`id_inventario`),
  ADD KEY `id_producto` (`id_producto`);

--
-- Indices de la tabla `orden_compra`
--
ALTER TABLE `orden_compra`
  ADD PRIMARY KEY (`id_orden`),
  ADD KEY `id_proveedor` (`id_proveedor`);

--
-- Indices de la tabla `producto`
--
ALTER TABLE `producto`
  ADD PRIMARY KEY (`id_producto`);

--
-- Indices de la tabla `proveedor`
--
ALTER TABLE `proveedor`
  ADD PRIMARY KEY (`id_proveedor`);

--
-- Indices de la tabla `registro_actividades`
--
ALTER TABLE `registro_actividades`
  ADD PRIMARY KEY (`id_actividad`);

--
-- Indices de la tabla `usuario`
--
ALTER TABLE `usuario`
  ADD PRIMARY KEY (`id_usuario`);

--
-- Indices de la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD PRIMARY KEY (`id_venta`),
  ADD KEY `id_cliente` (`id_cliente`),
  ADD KEY `ventas_ibfk_2` (`id_usuario`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `cliente`
--
ALTER TABLE `cliente`
  MODIFY `id_cliente` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=58;

--
-- AUTO_INCREMENT de la tabla `detalle_orden`
--
ALTER TABLE `detalle_orden`
  MODIFY `id_detalle_orden` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `detalle_ventas`
--
ALTER TABLE `detalle_ventas`
  MODIFY `id_detalle_venta` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=88;

--
-- AUTO_INCREMENT de la tabla `inventario`
--
ALTER TABLE `inventario`
  MODIFY `id_inventario` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `orden_compra`
--
ALTER TABLE `orden_compra`
  MODIFY `id_orden` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `producto`
--
ALTER TABLE `producto`
  MODIFY `id_producto` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2147483648;

--
-- AUTO_INCREMENT de la tabla `proveedor`
--
ALTER TABLE `proveedor`
  MODIFY `id_proveedor` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `registro_actividades`
--
ALTER TABLE `registro_actividades`
  MODIFY `id_actividad` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=39;

--
-- AUTO_INCREMENT de la tabla `usuario`
--
ALTER TABLE `usuario`
  MODIFY `id_usuario` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT de la tabla `ventas`
--
ALTER TABLE `ventas`
  MODIFY `id_venta` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=92;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `detalle_orden`
--
ALTER TABLE `detalle_orden`
  ADD CONSTRAINT `detalle_orden_ibfk_1` FOREIGN KEY (`id_orden`) REFERENCES `orden_compra` (`id_orden`),
  ADD CONSTRAINT `detalle_orden_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`);

--
-- Filtros para la tabla `detalle_ventas`
--
ALTER TABLE `detalle_ventas`
  ADD CONSTRAINT `detalle_ventas_ibfk_1` FOREIGN KEY (`id_venta`) REFERENCES `ventas` (`id_venta`),
  ADD CONSTRAINT `detalle_ventas_ibfk_2` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`);

--
-- Filtros para la tabla `inventario`
--
ALTER TABLE `inventario`
  ADD CONSTRAINT `inventario_ibfk_1` FOREIGN KEY (`id_producto`) REFERENCES `producto` (`id_producto`);

--
-- Filtros para la tabla `orden_compra`
--
ALTER TABLE `orden_compra`
  ADD CONSTRAINT `orden_compra_ibfk_1` FOREIGN KEY (`id_proveedor`) REFERENCES `proveedor` (`id_proveedor`);

--
-- Filtros para la tabla `ventas`
--
ALTER TABLE `ventas`
  ADD CONSTRAINT `ventas_ibfk_1` FOREIGN KEY (`id_cliente`) REFERENCES `cliente` (`id_cliente`),
  ADD CONSTRAINT `ventas_ibfk_2` FOREIGN KEY (`id_usuario`) REFERENCES `usuario` (`id_usuario`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
