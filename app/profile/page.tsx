import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";

export const metadata = {
  title: "Profile & Settings — Mission IIT GATE 2028",
  description: "Manage your personal GATE CSE study settings and profile.",
};

export default async function ProfilePage() {
  return <AuthenticatedWorkspace initialView="Settings" />;
}
