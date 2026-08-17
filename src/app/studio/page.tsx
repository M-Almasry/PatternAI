import React from "react";
import { getClients } from "@/features/clients/services/clientService";
import StudioClientWrapper from "./StudioClientWrapper";

export const dynamic = "force-dynamic";

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ clientId?: string; garment?: string }>;
}) {
  const { clientId, garment } = await searchParams;
  const clients = await getClients();

  return (
    <StudioClientWrapper
      clients={clients}
      initialClientId={clientId}
      initialGarment={garment}
    />
  );
}
