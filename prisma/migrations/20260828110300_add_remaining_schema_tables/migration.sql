-- Rename existing tables to preserve data
ALTER TABLE "User" RENAME TO "users";
ALTER TABLE "GroundStation" RENAME TO "ground_stations";
ALTER TABLE "Session" RENAME TO "sessions";

-- Add missing updatedAt column to users
ALTER TABLE "users" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Rename foreign key constraints on existing tables
ALTER TABLE "ground_stations" RENAME CONSTRAINT "GroundStation_userId_fkey" TO "ground_stations_userId_fkey";
ALTER TABLE "sessions" RENAME CONSTRAINT "Session_userId_fkey" TO "sessions_userId_fkey";

-- CreateTable satellites
CREATE TABLE "satellites" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "noradId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "satellites_pkey" PRIMARY KEY ("id")
);

-- CreateTable tle_data
CREATE TABLE "tle_data" (
    "id" TEXT NOT NULL,
    "satelliteId" TEXT NOT NULL,
    "line1" TEXT NOT NULL,
    "line2" TEXT NOT NULL,
    "epoch" TIMESTAMP(3) NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tle_data_pkey" PRIMARY KEY ("id")
);

-- CreateTable passes
CREATE TABLE "passes" (
    "id" TEXT NOT NULL,
    "groundStationId" TEXT NOT NULL,
    "satelliteId" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "maxElevation" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "passes_pkey" PRIMARY KEY ("id")
);

-- CreateTable favorites
CREATE TABLE "favorites" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "satelliteId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorites_pkey" PRIMARY KEY ("id")
);

-- CreateTable notification_preferences
CREATE TABLE "notification_preferences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "satelliteId" TEXT,
    "minElevation" DOUBLE PRECISION NOT NULL DEFAULT 10,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notification_preferences_pkey" PRIMARY KEY ("id")
);

-- CreateTable notifications
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "passId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "read" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable pass_logs
CREATE TABLE "pass_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "passId" TEXT NOT NULL,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pass_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable api_sync_history
CREATE TABLE "api_sync_history" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "recordsCount" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL,
    "errorMessage" TEXT,

    CONSTRAINT "api_sync_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "satellites_noradId_key" ON "satellites"("noradId");

-- CreateIndex
CREATE INDEX "tle_data_satelliteId_idx" ON "tle_data"("satelliteId");

-- CreateIndex
CREATE INDEX "passes_groundStationId_idx" ON "passes"("groundStationId");

-- CreateIndex
CREATE INDEX "passes_satelliteId_idx" ON "passes"("satelliteId");

-- CreateIndex
CREATE UNIQUE INDEX "favorites_userId_satelliteId_key" ON "favorites"("userId", "satelliteId");

-- CreateIndex
CREATE INDEX "notifications_userId_idx" ON "notifications"("userId");

-- CreateIndex
CREATE INDEX "pass_logs_userId_idx" ON "pass_logs"("userId");

-- AddForeignKey
ALTER TABLE "tle_data" ADD CONSTRAINT "tle_data_satelliteId_fkey" FOREIGN KEY ("satelliteId") REFERENCES "satellites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "passes" ADD CONSTRAINT "passes_groundStationId_fkey" FOREIGN KEY ("groundStationId") REFERENCES "ground_stations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "passes" ADD CONSTRAINT "passes_satelliteId_fkey" FOREIGN KEY ("satelliteId") REFERENCES "satellites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_satelliteId_fkey" FOREIGN KEY ("satelliteId") REFERENCES "satellites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification_preferences" ADD CONSTRAINT "notification_preferences_satelliteId_fkey" FOREIGN KEY ("satelliteId") REFERENCES "satellites"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_passId_fkey" FOREIGN KEY ("passId") REFERENCES "passes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pass_logs" ADD CONSTRAINT "pass_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pass_logs" ADD CONSTRAINT "pass_logs_passId_fkey" FOREIGN KEY ("passId") REFERENCES "passes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
