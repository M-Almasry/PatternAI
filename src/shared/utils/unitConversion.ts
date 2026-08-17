/**
 * Unit conversion utilities for tailoring and pattern drawing
 */

export const MM_PER_INCH = 25.4;
export const MM_PER_CM = 10;
export const PT_PER_INCH = 72;
export const PT_PER_MM = PT_PER_INCH / MM_PER_INCH; // ~2.83465 pt/mm

export function cmToMm(cm: number): number {
  return cm * 10;
}

export function mmToCm(mm: number): number {
  return mm / 10;
}

export function inchToCm(inch: number): number {
  return inch * 2.54;
}

export function cmToInch(cm: number): number {
  return cm / 2.54;
}

export function mmToPt(mm: number): number {
  return mm * PT_PER_MM;
}

export function ptToMm(pt: number): number {
  return pt / PT_PER_MM;
}

export function formatMeasurement(value: number | null | undefined, unit: "cm" | "inch" = "cm"): string {
  if (value === null || value === undefined || isNaN(value)) return "—";
  return `${value.toFixed(1)} ${unit === "cm" ? "سم" : "إنش"}`;
}
