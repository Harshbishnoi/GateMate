import { Prisma } from "@/lib/generated/prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { cloudDatabaseEnabled, cloudEnabled, getCurrentUserSession, isAuthorizedEmail } from "@/lib/auth";
import { database } from "@/lib/db";
import { workspaceSchema } from "@/lib/study";

const updateSchema = z.object({ version: z.number().int().min(0), data: workspaceSchema });

async function owner() {
  if (!cloudEnabled) return undefined;
  const session = await getCurrentUserSession();
  if (!session?.userId) return undefined;
  if (!isAuthorizedEmail(session.email)) {
    return undefined;
  }
  return session.userId;
}

export async function GET() {
  const id = await owner();
  if (!id) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!cloudDatabaseEnabled) {
    return NextResponse.json({ version: 0, data: null }, { headers: { "Cache-Control": "private, no-store" } });
  }
  const workspace = await database().workspace.findUnique({ where: { owner: id }, select: { version: true, data: true } });
  return NextResponse.json(workspace ?? { version: 0, data: null }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PUT(request: Request) {
  const id = await owner();
  if (!id) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  if (!cloudDatabaseEnabled) {
    return NextResponse.json({ version: 1 });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return NextResponse.json({ error: "Send workspace updates as JSON." }, { status: 415 });
  }
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid workspace data." }, { status: 400 });
  const { data, version } = parsed.data;
  const db = database();
  try {
    if (version === 0) {
      await db.workspace.create({ data: { owner: id, data } });
    } else {
      const result = await db.workspace.updateMany({
        where: { owner: id, version },
        data: { data, version: { increment: 1 } },
      });
      if (!result.count) return conflict();
    }
    return NextResponse.json({ version: version + 1 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return conflict();
    throw error;
  }
}

function conflict() {
  return NextResponse.json({ error: "This workspace changed in another tab. Reload to get the latest version." }, { status: 409 });
}
