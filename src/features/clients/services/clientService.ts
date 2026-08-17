import { prisma } from "@/shared/lib/prisma";
import type { ClientWithMeasurements } from "../types";
import type { CreateClientWithMeasurementsInput } from "../schemas/measurementSchemas";

export async function getClients(search?: string): Promise<ClientWithMeasurements[]> {
  const where = search
    ? {
        OR: [
          { name: { contains: search } },
          { phone: { contains: search } },
        ],
      }
    : {};

  return prisma.client.findMany({
    where,
    include: {
      measurements: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getClientById(id: string): Promise<ClientWithMeasurements | null> {
  return prisma.client.findUnique({
    where: { id },
    include: {
      measurements: {
        orderBy: { createdAt: "desc" },
      },
      designs: {
        orderBy: { createdAt: "desc" },
      },
    },
  });
}

export async function createClientWithMeasurements(
  input: CreateClientWithMeasurementsInput
): Promise<ClientWithMeasurements> {
  const { name, phone, notes, measurements } = input;

  return prisma.client.create({
    data: {
      name,
      phone,
      notes,
      measurements: {
        create: {
          ...measurements,
        },
      },
    },
    include: {
      measurements: true,
    },
  });
}

export async function updateClientMeasurements(
  clientId: string,
  measurementsData: CreateClientWithMeasurementsInput["measurements"]
) {
  return prisma.measurement.create({
    data: {
      clientId,
      ...measurementsData,
    },
  });
}

export async function deleteClient(id: string): Promise<void> {
  await prisma.client.delete({
    where: { id },
  });
}
