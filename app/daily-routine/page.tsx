import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";

export const metadata = {
  title: "My Daily Routine — Mission IIT GATE 2028",
  description: "Build better habits, stay consistent, and make every day count.",
};

export default async function DailyRoutinePage() {
  return <AuthenticatedWorkspace initialView="Daily Routine" />;
}
