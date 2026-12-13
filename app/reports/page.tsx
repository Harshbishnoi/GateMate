import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";

export const metadata = {
  title: "Analytics & Reports — Mission IIT GATE 2028",
  description: "Track focus hours, question accuracy, and weak subject analysis.",
};

export default async function ReportsPage() {
  return <AuthenticatedWorkspace initialView="Analytics" />;
}
