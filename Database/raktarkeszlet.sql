-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Gép: 127.0.0.1:3306
-- Létrehozás ideje: 2026. Dec 30. 20:06
-- Kiszolgáló verziója: 8.4.7
-- PHP verzió: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Adatbázis: `raktarkeszlet`
--
CREATE DATABASE IF NOT EXISTS `raktarkeszlet` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci;
USE `raktarkeszlet`;

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `movements`
--

DROP TABLE IF EXISTS `movements`;
CREATE TABLE IF NOT EXISTS `movements` (
  `TrID` int NOT NULL AUTO_INCREMENT,
  `ItemNumber` int NOT NULL,
  `Quantity` smallint NOT NULL,
  `MvmCode` tinyint NOT NULL,
  `CreatedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `Description` varchar(255) COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `PartnerID` int NOT NULL,
  `CreatedBy` int NOT NULL,
  `OriginalMovementID` int DEFAULT NULL,
  PRIMARY KEY (`TrID`),
  UNIQUE KEY `uq_original_movement` (`OriginalMovementID`),
  KEY `ItemNumber` (`ItemNumber`),
  KEY `MvmCode` (`MvmCode`),
  KEY `PartnerID` (`PartnerID`),
  KEY `CreatedBy` (`CreatedBy`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `movements`
--

INSERT INTO `movements` (`TrID`, `ItemNumber`, `Quantity`, `MvmCode`, `CreatedAt`, `Description`, `PartnerID`, `CreatedBy`, `OriginalMovementID`) VALUES
(1, 13042, 860, 1, '2026-11-14 21:56:23', NULL, 1, 1, NULL),
(2, 22015, 610, 1, '2026-11-14 22:03:06', NULL, 1, 1, NULL),
(3, 13062, 600, 1, '2026-11-14 22:03:43', NULL, 4, 1, NULL);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `mvmcodes`
--

DROP TABLE IF EXISTS `mvmcodes`;
CREATE TABLE IF NOT EXISTS `mvmcodes` (
  `MovementCode` tinyint NOT NULL,
  `MovementType` varchar(20) COLLATE utf8mb4_hungarian_ci NOT NULL,
  PRIMARY KEY (`MovementCode`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `mvmcodes`
--

INSERT INTO `mvmcodes` (`MovementCode`, `MovementType`) VALUES
(1, 'Bevételezés'),
(2, 'Kiadás'),
(3, 'Korrekció'),
(4, 'Sztornó');

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `partners`
--

DROP TABLE IF EXISTS `partners`;
CREATE TABLE IF NOT EXISTS `partners` (
  `PartnerID` int NOT NULL AUTO_INCREMENT,
  `PartnerName` varchar(150) COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `PartnerEmail` varchar(100) COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `CreatedDate` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ModifiedDate` datetime DEFAULT NULL,
  `PartnerStatus` tinyint(1) NOT NULL,
  `UpdatedBy` smallint DEFAULT NULL,
  `IsDealer` tinyint(1) NOT NULL,
  PRIMARY KEY (`PartnerID`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `partners`
--

INSERT INTO `partners` (`PartnerID`, `PartnerName`, `PartnerEmail`, `CreatedDate`, `ModifiedDate`, `PartnerStatus`, `UpdatedBy`, `IsDealer`) VALUES
(1, 'Kábeles Kft', NULL, '2026-11-14 21:43:36', NULL, 1, 0, 1),
(2, 'Villanyos Bt.', NULL, '2026-11-14 21:43:47', NULL, 1, 0, 1),
(3, 'Antennás Rt.', NULL, '2026-11-14 21:43:54', NULL, 1, 0, 1),
(4, 'Bármi Áron Ev.', NULL, '2026-11-14 21:44:02', NULL, 1, 0, 1),
(5, 'Kábel Ábel', NULL, '2026-11-14 21:44:47', NULL, 1, 0, 0),
(6, 'Gomb Elemér', NULL, '2026-11-14 21:45:43', NULL, 1, 0, 0),
(7, 'Felszer Elek', NULL, '2026-11-14 21:46:00', NULL, 1, 0, 0),
(8, 'Csatla Kolos', NULL, '2026-11-14 21:46:40', NULL, 1, 0, 0),
(9, 'Leltározó', NULL, '2026-12-30 17:58:46', NULL, 1, 0, 0),
(10, 'Selejtező', NULL, '2026-12-30 17:59:16', NULL, 1, 0, 0);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `prdcategories`
--

DROP TABLE IF EXISTS `prdcategories`;
CREATE TABLE IF NOT EXISTS `prdcategories` (
  `PrdCategoryID` int NOT NULL AUTO_INCREMENT,
  `ProductCategory` varchar(50) COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  PRIMARY KEY (`PrdCategoryID`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `prdcategories`
--

INSERT INTO `prdcategories` (`PrdCategoryID`, `ProductCategory`) VALUES
(2, 'elem'),
(3, 'kötőelem'),
(4, 'rögzítés'),
(5, 'segédanyag'),
(6, 'tartó építés'),
(7, 'villámvédelem'),
(8, 'átfeszítés'),
(9, 'LAN kábelezés'),
(10, 'RF átvitel'),
(11, 'rack szerelés'),
(12, 'villamosság'),
(13, 'optikai kábelezés'),
(14, 'kábel rogzítés'),
(15, 'tömítőanyag'),
(16, 'munkavédelem'),
(17, 'elektromos kábel');

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `products`
--

DROP TABLE IF EXISTS `products`;
CREATE TABLE IF NOT EXISTS `products` (
  `ItemNumber` int NOT NULL,
  `ProductName` varchar(255) COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `UnitsOfMeasure` varchar(6) COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `MinStockLevel` int DEFAULT NULL,
  `ProductStatus` tinyint(1) NOT NULL,
  `Category` int NOT NULL,
  PRIMARY KEY (`ItemNumber`),
  KEY `Category` (`Category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `products`
--

INSERT INTO `products` (`ItemNumber`, `ProductName`, `UnitsOfMeasure`, `MinStockLevel`, `ProductStatus`, `Category`) VALUES
(11009, 'Vezeték MKH 1x16 mm2 sodr Z/S H07VK', 'm', 20, 1, 17),
(11010, 'Kábel MT 2x0,75 mm2 sodr H05VVF', 'm', 40, 1, 17),
(11012, 'Kábel MT 2x1,5 mm2 sodr H05VVF', 'm', 100, 1, 17),
(11013, 'Kábel MT 3x1,5 mm2 sodr H05VVF', 'm', 100, 1, 17),
(11015, 'Kábel GT 2x1,5 mm2 sodr H07RN-F kültéri', 'm', 200, 1, 17),
(11017, 'WAGO Vezetékösszekötő 2x0.2-4mm2 oldható', 'db', 20, 1, 12),
(11020, 'Érvéghüvely 0,75 mm2 l=6 szig', 'db', 100, 1, 12),
(11021, 'Érvéghüvely 1 mm2 l=6 szig', 'db', 100, 1, 12),
(11022, 'Érvéghüvely 1,5 mm2 l=8 szig', 'db', 100, 1, 12),
(11025, 'Érvéghüvely 6 mm2 l=12,5 szig', 'db', 100, 1, 12),
(11034, 'saru szemes szigetelt 2,5/6 kék', 'db', 100, 1, 12),
(11037, 'saru szemes szigetelt 6/4 sárga', 'db', 100, 1, 12),
(11041, 'saru szemes szigetelt 6/10 sárga', 'db', 100, 1, 12),
(11044, 'Saru villás szigetelt 1,5/5 piros', 'db', 100, 1, 12),
(11047, 'Saru villás szigetelt 2,5/5 kék', 'db', 100, 1, 12),
(11050, 'Saru villás szigetelt 6/5 sárga', 'db', 100, 1, 12),
(11061, 'szigetelő szalag 10mx19 mm fekete', 'db', 10, 1, 5),
(11066, 'szigetelő szalag önvulkanizáló 19 mm', 'db', 10, 1, 5),
(11067, 'szigetelő szalag önvulkanizáló 38 mm', 'db', 10, 1, 5),
(11072, 'Elosztó 3-as 3m vezetékkel', 'db', 10, 1, 12),
(11075, 'Villásdugó 2P+F', 'db', 10, 1, 12),
(11080, 'Kismegszakító DC 1P C6', 'db', 20, 1, 12),
(11085, 'Elosztó 3-as 5m vezetékkel', 'db', 10, 1, 12),
(11086, 'Kábel MT 3X0,75 mm2 sodr H05VVF', 'm', 20, 1, 17),
(11087, 'Tracon-ZS127 12,7 -6,4 mm fekete zsugorcső', 'm', 5, 1, 12),
(11088, 'Tracon-ZS032 3,2-1,6 mm fekete zsugorcső', 'm', 5, 1, 12),
(11089, 'Tracon-ZS190 19-9,5 mm fekete zsugorcső', 'm', 5, 1, 12),
(11090, 'Tracon-ZS095 9,5-4,8 mm fekete zsugorcső', 'm', 5, 1, 12),
(11091, 'Tracon-ZS127K 12,7 -6,4 mm kék zsugorcső', 'm', 5, 1, 12),
(11092, 'Tracon-ZS032K 3,2-1,6 mm kék zsugorcső', 'm', 5, 1, 12),
(11093, 'Tracon-ZS190K 19-9,5 mm kék zsugorcső', 'm', 5, 1, 12),
(11094, 'Tracon-ZS095K 9,5-4,8 mm kék zsugorcső', 'm', 5, 1, 12),
(11095, 'Tracon-ZS127ZS 12,7 -6,4 mm zöld-sárga zsugorcső', 'm', 5, 1, 12),
(11096, 'Tracon-ZS190ZS 19-9,5 mm zöld-sárga zsugorcső', 'm', 5, 1, 12),
(11097, 'Elosztó 3-as 1,5m vezetékkel', 'db', 20, 1, 12),
(11099, 'Elosztó 5-ös 5m vezetékkel', 'db', 10, 1, 12),
(11100, 'Elosztó 3-as szerelhető', 'db', 10, 1, 12),
(11101, '3M szalag 19X20 mm UV álló Scotch', 'db', 10, 1, 5),
(11102, 'saru villás szigetelt 6/10 sárga', 'db', 100, 1, 12),
(11103, 'Tracon-ZS032ZS 3,2-1,6 mm zöld-sárga', 'm', 5, 1, 12),
(11104, 'Tracon-ZS095ZS 9,5-4,8 mm zöld-sárga', 'm', 5, 1, 12),
(11105, 'Tracon-ZS127ZS 12,7 -6,4 mm zöld-sárga', 'm', 5, 1, 12),
(11106, 'Vezeték MKH 1x1,5 mm2 sodr Z/S H07VK *', 'm', 100, 1, 17),
(11107, 'Vezeték MKH 1x6 mm2 sodr Z/S H07VK *', 'm', 40, 1, 17),
(11108, 'szigeteletlen szemes saru 1,5 mm2; M4', 'db', 100, 1, 12),
(11109, 'szigetelt szemes saru 6 mm2; M8', 'db', 100, 1, 12),
(12001, 'Csavar garnitúra Rack M6', 'db', 200, 1, 11),
(12003, 'Pasolink iPaso 200/400 AMP 4P power con.', 'db', 30, 1, 11),
(13008, 'tömszelence PG11', 'db', 20, 1, 12),
(13009, 'tömszelence PG13,5', 'db', 20, 1, 12),
(13019, 'XBS CL20W bilincs+tipli+csavar Mü-II 20-as csőhöz 6x30 tiplivel', 'db', 100, 1, 14),
(13026, 'Erico 24SC1011 clip lemezre peremkapocs', 'db', 100, 1, 14),
(13029, 'OBO 165/MBG (tetővezetéktartó lapostető)', 'db', 60, 1, 14),
(13030, 'Gégecső D20 lépésálló', 'm', 60, 1, 12),
(13039, 'Toldó N-N mama-papa pipa 50R', 'db', 40, 1, 10),
(13042, 'Kábel koax CNT-300 TZC50097 7,6mm vékony', 'm', 400, 1, 10),
(13044, 'Csatlakozó N papa egyenes CNT-300 50 Ohm', 'db', 40, 1, 10),
(13045, 'Kábel koax RG 223 U', 'm', 200, 1, 10),
(13046, 'Csatlakozó N papa egyenes RG223 50R', 'db', 20, 1, 10),
(13048, 'Csatlakozó TNC papa pipa RG223 50R', 'db', 20, 1, 10),
(13051, 'Csatlakozó TNC pipa 7mm-es kábelre', 'db', 40, 1, 10),
(13052, 'Kábelcsatorna öntapadós 15X10 KOPOS', 'm', 60, 1, 12),
(13053, 'Kábelcsatorna öntapadós 20X20 KOPOS', 'm', 60, 1, 12),
(13056, 'OBO BILINCS 3-7mm 2250071', 'db', 100, 1, 14),
(13057, 'OBO BILINCS 6-13mm 2250136', 'db', 100, 1, 14),
(13062, 'OBO 2006 35 RW ISO Nagel-Clip 6mm, L35 2225425', 'db', 100, 1, 14),
(13063, 'OBO 2010 35 RW ISO Nagel-Clip 10mm, L35 2225816', 'db', 100, 1, 14),
(13064, 'kötegelő jelzőcimkés 210*2,5mm', 'cs', 10, 1, 5),
(13065, 'Erico 24SC67 clip lemezre peremkapocs', 'db', 100, 1, 14),
(13070, 'M20 műa bilincs OBO B2149010', 'db', 100, 1, 14),
(13071, 'MűII-es 20-as védőcső', 'm', 60, 1, 12),
(13072, 'Csatlakozó N papa egyenes SZERELHETŐ RG223 50R', 'db', 20, 1, 10),
(13073, 'Csatlakozó TNC papa pipa SZERELHETŐ RG223 50R', 'db', 20, 1, 10),
(13075, 'kábelrögzítő szeggel 6-os', 'cs', 10, 1, 14),
(13076, 'kábelrögzítő szeggel 10-es', 'cs', 10, 1, 14),
(13077, 'N mama - TNC papa pipa 2m jumper', 'db', 20, 1, 10),
(13078, 'Csatlakozó N papa egyenes WL400 (RG8) (Rosenberger vagy Huber+Suhner)', 'db', 40, 1, 10),
(13079, 'Kábelkötegelő 250x3,6 fekete *', 'cs', 10, 1, 5),
(13080, 'Kábelkötegelő 200x2,6 fekete *', 'cs', 10, 1, 5),
(13081, 'Kábelkötegelő 290x3,6 fekete *', 'cs', 10, 1, 5),
(13082, 'Kábelkötegelő 430x4,8 fekete *', 'cs', 10, 1, 5),
(15002, 'LR6 AA elem 1,5V', 'db', 10, 1, 2),
(15003, 'LR03 AAA elem 1,5V', 'db', 10, 1, 2),
(15004, 'CR2032 gombelem 3V', 'db', 10, 1, 2),
(15006, 'CR2016 gombelem 3V', 'db', 10, 1, 2),
(15007, 'V23GA elem 12V', 'db', 10, 1, 2),
(15010, 'Vízálló szerelőkesztyű - 10', 'db', 10, 1, 16),
(15015, 'GLOVA munkavédelmi kesztyű 9/L *', 'db', 10, 1, 16),
(15016, 'GLOVA munkavédelmi kesztyű 10/XL *', 'db', 10, 1, 16),
(15017, 'GLOVA munkavédelmi kesztyű 11/XXL *', 'db', 10, 1, 16),
(15018, 'Dymo Vinyl szalag 12mm x 5,5 mm fekete/sárga *', 'db', 10, 1, 5),
(16006, 'Faszerkezeti építőcsavar 8x100mm', 'db', 50, 1, 3),
(16007, 'Faszerkezeti építőcsavar 8x120mm', 'db', 50, 1, 3),
(16008, 'Faszerkezeti építőcsavar 8x50mm', 'db', 50, 1, 3),
(16009, 'Faszerkezeti építőcsavar 8x60mm', 'db', 50, 1, 3),
(17001, 'Vágókorong Inox 125x1', 'db', 5, 1, 5),
(21003, '8-as horganyzott alátét', 'db', 100, 1, 3),
(21005, '8-as fakötésű alátét', 'db', 50, 1, 3),
(21008, 'M8 horganyzott hatlapfejű anya', 'db', 100, 1, 3),
(21015, '10-es alátét sima', 'db', 100, 1, 3),
(21016, '10-es fakötésű alátét', 'db', 100, 1, 3),
(21021, 'M10 horganyzott hatlapfejű anya', 'db', 100, 1, 3),
(21035, '12-es horganyzott alátét', 'db', 100, 1, 3),
(21039, '12-es fakötésű alátét', 'db', 100, 1, 3),
(21042, 'M12 horganyzott hatlapfejű anya', 'db', 100, 1, 3),
(21084, 'önmetsző csavar 4x25', 'db', 100, 1, 3),
(21087, 'önmetsző csavar 3,9x32', 'db', 100, 1, 3),
(22001, 'Szerelt U/UTP Cat5 lengőkábel 0,5m', 'db', 20, 1, 9),
(22002, 'Szerelt U/UTP CAT6 lengőkábel 1m', 'db', 20, 1, 9),
(22003, 'Szerelt U/UTP CAT6 lengőkábel 5m', 'db', 10, 1, 9),
(22004, 'Szerelt U/UTP CAT5 lengőkábel 5m', 'db', 10, 1, 9),
(22009, 'Szerelt F/UTP CAT5 lengőkábel 10m', 'db', 10, 1, 9),
(22010, 'Szerelt S/FTP CAT6E lengőkábel 0,5m', 'db', 20, 1, 9),
(22011, 'Szerelt F/UTP CAT6 lengőkábel 2m', 'db', 20, 1, 9),
(22015, 'Kábel U/UTP CAT5e 4x2xAWG24/1 Fali', 'm', 400, 1, 9),
(22016, 'RJ45 csatlakozó dugó F/UTP CAT5e 4x2xAWG24/1', 'db', 200, 1, 9),
(22021, 'Kábel FTP Cat5e tömör árny kültéri', 'm', 400, 1, 9),
(22024, 'Csatlakozó dugó RJ45 sodrott nem árny.kábelre', 'db', 200, 1, 9),
(22026, 'Törésgátló RJ45', 'db', 200, 1, 9),
(22033, 'Toldó UTP Cat6', 'db', 20, 1, 9),
(22034, 'Szerelt U/UTP Cat5 lengőkábel 1m', 'db', 20, 1, 9),
(22035, 'Szerelt U/UTP Cat5 lengőkábel 2m', 'db', 20, 1, 9),
(22036, 'Sszerelt U/UTP Cat5 lengőkábel 3m', 'db', 20, 1, 9),
(22037, 'Equip junction box (elosztó doboz) Cat6 árnyékolt bekötős', 'db', 20, 1, 9),
(25001, 'kábelvédőcső hasított SHR08', 'm', 40, 1, 13),
(25003, 'EFB Kompakt FTTH műanyag falialjzat, 2/4 portos', 'db', 10, 1, 13),
(25005, 'GJYXFCH-2F G657A1 kültéri FTTH leágazó kábel', 'm', 200, 1, 13),
(25006, 'Isopropyl alkohol spray 400ml', 'db', 5, 1, 5),
(26006, 'SPRAY, WD40 100 ml', 'db', 5, 1, 5),
(26010, 'Rawlplug R-KEM II kétkomponensű poliészter ragasztó gyanta ', 'db', 6, 1, 15),
(26011, 'sziloplaszt fehér', 'db', 6, 1, 15),
(26012, 'FBS extra erős tömítő-ragasztó 310 ml', 'db', 6, 1, 15),
(27010, 'tipli önfeszítő + csavar 6x40', 'db', 100, 1, 4),
(27015, 'tipli önfeszítő + csavar 10x100', 'db', 100, 1, 4),
(27019, 'Tipli M6x40 beütős', 'db', 100, 1, 4),
(27040, 'gipszkarton csavar fába 3,5 x 45', 'db', 100, 1, 4),
(28001, 'Sodronykötél 4 mm', 'm', 100, 1, 8),
(28002, 'bilincs sodronyszorító M5 4,5-7 mm', 'db', 20, 1, 8),
(28003, 'Kötélszív 4-5 mm-es sodronyhoz', 'db', 20, 1, 8),
(28005, 'S kampó', 'db', 20, 1, 8),
(28006, 'huzalfeszítő kampós 6x100mm', 'db', 20, 1, 8),
(28010, 'Huzalfeszítő kampó-szem 6-os', 'db', 20, 1, 8),
(28011, 'Huzalfeszítő kampó-szem 8-os', 'db', 20, 1, 8),
(28012, 'S-kampó 6*55', 'db', 20, 1, 8),
(29001, 'Acélcső horg. 2\"x3,6mm (60,0mm)', 'm', 10, 1, 6),
(29002, 'Tetőtartó bilincs R31,5 balos', 'db', 10, 1, 6),
(29003, 'Tetőtartó bilincs R31,5 egyenes', 'db', 10, 1, 6),
(29004, 'Tetőtartó bilincs R31,5 jobbos', 'db', 10, 1, 6),
(29006, 'Esővédő műanyag sapka 2” (Guman sapka)', 'db', 10, 1, 6),
(29007, 'Tetőtartó esővédőlemez 60-s fém', 'db', 5, 1, 6),
(29010, 'tetőkibúvó alu 60x60', 'db', 5, 1, 6),
(29012, 'V-sat jellegű tartó', 'db', 10, 1, 6),
(29014, 'V-sat tartó 2x2 63-as csővel', 'db', 10, 1, 6),
(29015, 'V-sat tartó nyeregtetős taréjlemezestető', 'db', 10, 1, 6),
(29016, 'JÁRDALAP 40X40X6 beton', 'db', 20, 1, 6),
(29020, 'Pipa tartó csőre 400X400 2db U pánttal', 'db', 10, 1, 6),
(29022, 'Pipa tartó csőre 600x400 U pánttal', 'db', 10, 1, 6),
(29024, 'C adapter 400x900', 'db', 5, 1, 6),
(29025, 'C adapter 400x1200', 'db', 5, 1, 6),
(29026, 'C adapter 600x900', 'db', 5, 1, 6),
(29027, 'C adapter 600x1200', 'db', 5, 1, 6),
(29031, 'gumiharang 60-as csőre önmetsző csavarokkal, alátéttel', 'db', 5, 1, 6),
(29032, 'Stefino antenna konzol cserép alá 50 cm (Freeband)', 'db', 5, 1, 6),
(29033, 'Stefino antenna konzol, lapostető (Freeband)', 'db', 5, 1, 6),
(29034, 'Lapostetős 2 járdalapos tartó Ø60-as csővel 1000mm', 'db', 5, 1, 6),
(29035, 'Lapostetős 3 lábú \"könnyített\" tartó Ø60-as csővel 2200mm', 'db', 5, 1, 6),
(29037, 'Gumilemez 15m*1,25m*4mm', 'm', 15, 1, 6),
(29038, '60-as (2\"-os) csőre bilincselhető VV-i szívócsúcs', 'db', 5, 1, 6),
(31001, 'alusodrony villámvédelmi 70 mm2 (19x2,1)', 'm', 50, 1, 7),
(31002, 'Alumax 70/2', 'db', 20, 1, 7),
(31003, 'saru eka alu 70/2 csavaros', 'db', 20, 1, 7);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `userroles`
--

DROP TABLE IF EXISTS `userroles`;
CREATE TABLE IF NOT EXISTS `userroles` (
  `RoleID` tinyint NOT NULL,
  `RoleName` varchar(20) COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  PRIMARY KEY (`RoleID`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `userroles`
--

INSERT INTO `userroles` (`RoleID`, `RoleName`) VALUES
(1, 'admin'),
(2, 'raktáros'),
(3, 'leltárellenőr'),
(4, 'csak olvasó');

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `UserID` int NOT NULL AUTO_INCREMENT,
  `UserName` varchar(50) COLLATE utf8mb4_hungarian_ci NOT NULL,
  `Password` text CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci NOT NULL,
  `Salt` text CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci NOT NULL,
  `FirstName` varchar(50) COLLATE utf8mb4_hungarian_ci NOT NULL,
  `LastName` varchar(50) COLLATE utf8mb4_hungarian_ci NOT NULL,
  `UserEmail` varchar(100) COLLATE utf8mb4_hungarian_ci NOT NULL,
  `UserRole` tinyint(1) NOT NULL,
  `UserStatus` tinyint(1) NOT NULL,
  `CreatedDate` datetime DEFAULT CURRENT_TIMESTAMP,
  `ModifiedDate` datetime DEFAULT NULL,
  `UpdatedBy` smallint DEFAULT NULL,
  PRIMARY KEY (`UserID`),
  KEY `UserRole` (`UserRole`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `users`
--

INSERT INTO `users` (`UserID`, `UserName`, `Password`, `Salt`, `FirstName`, `LastName`, `UserEmail`, `UserRole`, `UserStatus`, `CreatedDate`, `ModifiedDate`, `UpdatedBy`) VALUES
(1, 'ipolefko', 'AQAAAAIAAYagAAAAEPijzT4yJh5SI+9bTOnlIw5l7za4shVQpADSSpVFGuKv2GXsKuEJjR+VH3Xp30OH+A==', '', 'Istvan', 'Polefko', 'polefko.istvan@t-online.hu', 1, 1, '2026-11-14 00:00:00', NULL, 1),
(2, 'ginanovak', 'AQAAAAIAAYagAAAAEKj1Hk0TS67IJ0Ktx/jI5Gw6/LgVeVzSvhT0ME5UrZ5ztuv3vv5f94s6upb87lVVOA==', '', 'Georgina', 'Novak', 'ginanovak@gmail.com', 1, 1, '2026-11-14 00:00:00', NULL, 1),
(3, 'sandorsaffron', 'AQAAAAIAAYagAAAAEFUYRemm5lClyx2U9fM4x0syIwyNaByazB0vh13OPLxzDgD/qHsv6ZUfw5AGuWmr8Q==', '', 'Sándor', 'Sáfrány', 'sandorsaffron@gmail.com', 1, 1, '2026-11-14 00:00:00', NULL, 1),
(4, 'jozsi', 'AQAAAAIAAYagAAAAECpWPU7EdPOFcm9atZzCHW6VQTqUxpHjSmMGx1NyX/YJZKQlOOHV8Qytgz99S7x/MQ==', '', 'József', 'Raklap', 'raktarosjozsi@gmail.com', 2, 1, '2026-11-14 00:00:00', NULL, 1),
(5, 'kata', 'AQAAAAIAAYagAAAAELnJjE12tijnq+cW8g+9sqYnUjptbLCP7aRaLiJ7hdOU2pKrSbOvxcrQgbFMR7wp5w==', '', 'Katalin', 'Polcos', 'polcoskata@gmail.com', 2, 1, '2026-11-14 00:00:00', NULL, 1),
(6, 'boss', 'AQAAAAIAAYagAAAAED6bZivgk1JpqAAckcBj1Wa2xpXZsdKtZIRIk/NZl0YZh+nEy/6UZTgDC20wAYekuw==', '', 'György', 'Garázs', 'gygarage@gmail.com', 4, 1, '2026-11-14 00:00:00', NULL, 1),
(7, 'admin', 'AQAAAAIAAYagAAAAEDTX4bMr8GLGXTK2li4PvQ4MYsdnIQOXvAQRwJoiohUIRvcrJ7UrGy05yfGCwQ1TJA==', '', 'Gazdi', 'Rendszer', 'rgazdi@gmail.com', 1, 1, '2026-12-30 00:00:00', NULL, 1),
(8, 'depo_admin', 'AQAAAAIAAYagAAAAEDYydwuOMwDYDJUXpsYQ0notN9KfDFiwXXMdJLhGf3G5kM6Kz+TNa6VwcBQFdFV+WA==', '', 'Depo', 'Admin', 'admin@example.com', 1, 1, '2026-12-30 19:33:37', NULL, NULL);

--
-- Megkötések a kiírt táblákhoz
--

--
-- Megkötések a táblához `movements`
--
ALTER TABLE `movements`
  ADD CONSTRAINT `fk_Movements_CreatedBy` FOREIGN KEY (`CreatedBy`) REFERENCES `users` (`UserID`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Movements_ItemNumber` FOREIGN KEY (`ItemNumber`) REFERENCES `products` (`ItemNumber`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Movements_MvmCode` FOREIGN KEY (`MvmCode`) REFERENCES `mvmcodes` (`MovementCode`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_Movements_PartnerID` FOREIGN KEY (`PartnerID`) REFERENCES `partners` (`PartnerID`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_original_movement` FOREIGN KEY (`OriginalMovementID`) REFERENCES `movements` (`TrID`) ON DELETE RESTRICT;

--
-- Megkötések a táblához `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `fk_Products_Category` FOREIGN KEY (`Category`) REFERENCES `prdcategories` (`PrdCategoryID`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Megkötések a táblához `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_Users_UserRole` FOREIGN KEY (`UserRole`) REFERENCES `userroles` (`RoleID`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
