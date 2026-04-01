ALTER TABLE "User"
ADD COLUMN "fullName" TEXT,
ADD COLUMN "username" TEXT,
ADD COLUMN "googleId" TEXT;

ALTER TABLE "User"
ALTER COLUMN "password" DROP NOT NULL;

CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");
