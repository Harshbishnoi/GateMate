import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";

export const metadata = {
  title: "Settings — Mission IIT GATE 2028",
  description: "Configure study targets, daily time budgets, and backup exports.",
};

export default async function SettingsPage() {
  return <AuthenticatedWorkspace initialView="Settings" />;
}
