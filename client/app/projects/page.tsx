// app/projects/page.tsx

import ProjectsComponent from "@/components/ui/ProjectComponent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects",
  description: "My portfolio projects",
};

export default function ProjectsPage() {
  return (
    <ProjectsComponent />
  )
}