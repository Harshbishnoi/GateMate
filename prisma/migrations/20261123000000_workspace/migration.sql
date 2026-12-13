CREATE TABLE "Workspace" (
    "owner" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "data" JSONB NOT NULL,
    CONSTRAINT "Workspace_pkey" PRIMARY KEY ("owner")
);
