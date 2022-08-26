-- DropForeignKey
ALTER TABLE "user_notification_configurations" DROP CONSTRAINT "user_notification_configurations_userId_fkey";

-- AddForeignKey
ALTER TABLE "user_notification_configurations" ADD CONSTRAINT "user_notification_configurations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
