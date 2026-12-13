import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";

export const metadata = {
  title: "Dashboard — Mission IIT GATE 2028",
  description: "Personal GATE CSE preparation overview and daily countdown.",
};

export default async function DashboardPage() {
  return <AuthenticatedWorkspace initialView="Overview" />;
}
