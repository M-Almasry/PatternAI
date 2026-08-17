import type { Client as PrismaClientModel, Measurement as PrismaMeasurementModel } from "@prisma/client";

export type Client = PrismaClientModel;
export type Measurement = PrismaMeasurementModel;

export interface ClientWithMeasurements extends Client {
  measurements: Measurement[];
}

export type MeasurementKey =
  | "bust"
  | "waist"
  | "hips"
  | "shoulderWidth"
  | "neckCircumference"
  | "frontWaistLength"
  | "backLength"
  | "bustHeight"
  | "bustDistance"
  | "sleeveLength"
  | "armCircumference"
  | "wristCircumference"
  | "skirtLength"
  | "dressLength"
  | "thighCircumference";

export interface MeasurementFormData {
  name: string;
  phone?: string;
  notes?: string;
  unit: "cm" | "inch";
  bust: number;
  waist: number;
  hips: number;
  shoulderWidth: number;
  neckCircumference?: number;
  frontWaistLength?: number;
  backLength?: number;
  bustHeight?: number;
  bustDistance?: number;
  sleeveLength?: number;
  armCircumference?: number;
  wristCircumference?: number;
  skirtLength?: number;
  dressLength?: number;
  thighCircumference?: number;
  fabricType: "woven" | "stretch";
  easeAllowance: number;
}
