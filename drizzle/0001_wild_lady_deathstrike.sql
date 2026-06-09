CREATE TABLE `companies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`logoUrl` text,
	`logoKey` text,
	`brandingColor` varchar(7),
	`phone` varchar(20),
	`email` varchar(320),
	`address` text,
	`city` varchar(100),
	`state` varchar(100),
	`country` varchar(100),
	`postalCode` varchar(20),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `companies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `guardAssignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`guardId` int NOT NULL,
	`propertyId` int NOT NULL,
	`shift` enum('morning','afternoon','night','flexible') NOT NULL DEFAULT 'flexible',
	`active` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `guardAssignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `locations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`propertyId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`latitude` decimal(10,8) NOT NULL,
	`longitude` decimal(11,8) NOT NULL,
	`gpsRadius` int DEFAULT 50,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `locations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `properties` (
	`id` int AUTO_INCREMENT NOT NULL,
	`companyId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('apartment','hotel','mine','farm','office','warehouse','other') NOT NULL,
	`description` text,
	`address` text,
	`city` varchar(100),
	`state` varchar(100),
	`country` varchar(100),
	`postalCode` varchar(20),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `properties_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `qrAssignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`qrCodeId` int NOT NULL,
	`guardId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `qrAssignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `qrCodes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`locationId` int NOT NULL,
	`label` varchar(255) NOT NULL,
	`code` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `qrCodes_id` PRIMARY KEY(`id`),
	CONSTRAINT `qrCodes_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `reports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`propertyId` int NOT NULL,
	`reportType` enum('shift','compliance','scan-log','summary') NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`generatedBy` int NOT NULL,
	`dateRange` json,
	`data` json,
	`pdfUrl` text,
	`pdfKey` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `reports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`guardId` int NOT NULL,
	`qrCodeId` int NOT NULL,
	`propertyId` int NOT NULL,
	`locationId` int NOT NULL,
	`guardLatitude` decimal(10,8),
	`guardLongitude` decimal(11,8),
	`gpsAccuracy` int,
	`gpsVerified` boolean NOT NULL DEFAULT false,
	`status` enum('on-time','late','overdue','missed') NOT NULL DEFAULT 'on-time',
	`timestamp` datetime NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `scans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `shifts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`guardId` int NOT NULL,
	`propertyId` int NOT NULL,
	`shiftDate` datetime NOT NULL,
	`shiftType` enum('morning','afternoon','night') NOT NULL,
	`startTime` datetime NOT NULL,
	`endTime` datetime NOT NULL,
	`requiredScans` int NOT NULL DEFAULT 8,
	`completedScans` int NOT NULL DEFAULT 0,
	`status` enum('scheduled','in-progress','completed','missed') NOT NULL DEFAULT 'scheduled',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `shifts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','controller','guard') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `profilePictureUrl` text;--> statement-breakpoint
ALTER TABLE `users` ADD `profilePictureKey` text;--> statement-breakpoint
CREATE INDEX `ownerId_idx` ON `companies` (`ownerId`);--> statement-breakpoint
CREATE INDEX `guardId_idx` ON `guardAssignments` (`guardId`);--> statement-breakpoint
CREATE INDEX `propertyId_idx` ON `guardAssignments` (`propertyId`);--> statement-breakpoint
CREATE INDEX `propertyId_idx` ON `locations` (`propertyId`);--> statement-breakpoint
CREATE INDEX `companyId_idx` ON `properties` (`companyId`);--> statement-breakpoint
CREATE INDEX `qrCodeId_idx` ON `qrAssignments` (`qrCodeId`);--> statement-breakpoint
CREATE INDEX `guardId_idx` ON `qrAssignments` (`guardId`);--> statement-breakpoint
CREATE INDEX `locationId_idx` ON `qrCodes` (`locationId`);--> statement-breakpoint
CREATE INDEX `code_idx` ON `qrCodes` (`code`);--> statement-breakpoint
CREATE INDEX `propertyId_idx` ON `reports` (`propertyId`);--> statement-breakpoint
CREATE INDEX `generatedBy_idx` ON `reports` (`generatedBy`);--> statement-breakpoint
CREATE INDEX `guardId_idx` ON `scans` (`guardId`);--> statement-breakpoint
CREATE INDEX `qrCodeId_idx` ON `scans` (`qrCodeId`);--> statement-breakpoint
CREATE INDEX `propertyId_idx` ON `scans` (`propertyId`);--> statement-breakpoint
CREATE INDEX `timestamp_idx` ON `scans` (`timestamp`);--> statement-breakpoint
CREATE INDEX `guardId_idx` ON `shifts` (`guardId`);--> statement-breakpoint
CREATE INDEX `propertyId_idx` ON `shifts` (`propertyId`);--> statement-breakpoint
CREATE INDEX `shiftDate_idx` ON `shifts` (`shiftDate`);--> statement-breakpoint
CREATE INDEX `openId_idx` ON `users` (`openId`);--> statement-breakpoint
CREATE INDEX `role_idx` ON `users` (`role`);