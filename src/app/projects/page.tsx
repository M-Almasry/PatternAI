import React from "react";
import { prisma } from "@/shared/lib/prisma";
import ProjectsClientWrapper from "./ProjectsClientWrapper";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const designs = await prisma.design.findMany({
    include: {
      client: {
        include: {
          measurements: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      },
      adjustments: {
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const clients = await prisma.client.findMany({
    select: {
      id: true,
      name: true,
    },
    orderBy: { name: "asc" },
  });

  return <ProjectsClientWrapper initialDesigns={designs} clients={clients} />;
}
