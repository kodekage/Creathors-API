-- CreateTable
CREATE TABLE "user_notification_configurations" (
    "id" TEXT NOT NULL,
    "loginPushAlert" BOOLEAN NOT NULL,
    "loginEmailAlert" BOOLEAN NOT NULL,
    "transactionPushAlert" BOOLEAN NOT NULL,
    "transactionEmailAlert" BOOLEAN NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_notification_configurations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_notification_configurations_userId_key" ON "user_notification_configurations"("userId");

-- AddForeignKey
ALTER TABLE "user_notification_configurations" ADD CONSTRAINT "user_notification_configurations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
