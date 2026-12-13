import { AuthenticatedWorkspace } from "@/components/authenticated-workspace";

export default async function Home() {
  return <AuthenticatedWorkspace initialView="Overview" />;
}
