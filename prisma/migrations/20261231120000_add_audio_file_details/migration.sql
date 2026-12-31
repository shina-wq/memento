-- AlterTable
-- Meetings created before this migration are seed data with .mp3 keys, so
-- backfill them with placeholder values, then drop the defaults: every new
-- meeting must say what it stores.
ALTER TABLE "meeting" ADD COLUMN     "audioContentType" TEXT NOT NULL DEFAULT 'audio/mpeg',
ADD COLUMN     "audioSizeBytes" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "meeting" ALTER COLUMN "audioContentType" DROP DEFAULT,
ALTER COLUMN "audioSizeBytes" DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX "meeting_audioKey_key" ON "meeting"("audioKey");
