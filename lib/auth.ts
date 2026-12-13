import { auth as clerkAuth, currentUser as clerkCurrentUser } from "@clerk/nextjs/server";
import { isAuthorizedEmail } from "./auth-user.ts";

export { isAuthorizedEmail };

export const authEnabled = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  (process.env.CLERK_SECRET_KEY || process.env.CLERK_API_KEY)
);

export const cloudDatabaseEnabled = Boolean(process.env.DATABASE_URL);

export const cloudEnabled = authEnabled;

export const allowedUserEmail = process.env.ALLOWED_USER_EMAIL?.trim().toLowerCase();

export interface UserSession {
  userId: string;
  email: string | null;
  name: string | null;
}

export async function getCurrentUserSession(): Promise<UserSession | null> {
  if (!authEnabled) return null;
  try {
    const { userId } = await clerkAuth();
    if (!userId) return null;

    let email: string | null = null;
    let name: string | null = null;

    try {
      const user = await clerkCurrentUser();
      email =
        user?.primaryEmailAddress?.emailAddress ??
        user?.emailAddresses?.[0]?.emailAddress ??
        null;
      name =
        user?.fullName ??
        user?.firstName ??
        user?.username ??
        (email ? email.split("@")[0] : null);
    } catch {
      // Backend user fetch fallback
    }

    return {
      userId,
      email,
      name: name ?? "Student",
    };
  } catch {
    return null;
  }
}
