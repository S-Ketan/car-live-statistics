/*
  Warnings:

  - You are about to drop the `Attachement` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `Attachement` DROP FOREIGN KEY `Attachement_protocolId_fkey`;

-- DropForeignKey
ALTER TABLE `Attachement` DROP FOREIGN KEY `Attachement_vehicleId_fkey`;

-- DropTable
DROP TABLE `Attachement`;

-- CreateTable
CREATE TABLE `Attachment` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `vehicleId` INTEGER NULL,
    `protocolId` INTEGER NULL,
    `attachmentType` VARCHAR(191) NOT NULL,
    `data` LONGBLOB NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Attachment` ADD CONSTRAINT `Attachment_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Attachment` ADD CONSTRAINT `Attachment_protocolId_fkey` FOREIGN KEY (`protocolId`) REFERENCES `Protocol`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
