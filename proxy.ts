import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";

const hasClerk = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  (process.env.CLERK_SECRET_KEY || process.env.CLERK_API_KEY)
);

function isPublicPath(pathname: string): boolean {
  return (
    pathname === "/sign-in" ||
    pathname.startsWith("/sign-in/") ||
    pathname === "/sign-up" ||
    pathname.startsWith("/sign-up/")
  );
}

const clerkHandler = hasClerk
  ? clerkMiddleware(async (auth, req) => {
      const { pathname } = req.nextUrl;

      // 1. Direct API protection: return 401 Unauthorized for unauthenticated API requests
      if (pathname.startsWith("/api/")) {
        if (!isPublicPath(pathname)) {
          const { userId } = await auth();
          if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
          }
        }
        return NextResponse.next();
      }

      // 2. Protected routes: always redirect unauthenticated visitors to sign-in on server
      if (!isPublicPath(pathname)) {
        const { userId, redirectToSignIn } = await auth();
        if (!userId) {
          return redirectToSignIn({ returnBackUrl: req.url });
        }
      }
    })
  : null;

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (clerkHandler) {
    return clerkHandler(req, event);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
