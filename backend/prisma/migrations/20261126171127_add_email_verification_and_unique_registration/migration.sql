/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `registrations` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "users" ADD COLUMN     "emailVerifiedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "registrations_userId_key" ON "registrations"("userId");
