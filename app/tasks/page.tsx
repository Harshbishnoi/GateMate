import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";

export const metadata = {
  title: "Study Tasks & Planner — Mission IIT GATE 2028",
  description: "Schedule GATE study blocks, revisions, and college commitments.",
};

export default async function TasksPage() {
  return <AuthenticatedWorkspace initialView="Study Planner" />;
}
