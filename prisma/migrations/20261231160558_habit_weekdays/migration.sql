-- AlterTable
ALTER TABLE "Habit" ADD COLUMN     "weekdays" INTEGER[] DEFAULT ARRAY[]::INTEGER[];
