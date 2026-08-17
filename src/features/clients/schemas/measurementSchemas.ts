import { z } from "zod";

export const clientSchema = z.object({
  name: z.string().min(2, "يجب أن يتكون اسم الزبونة من حرفين على الأقل"),
  phone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const measurementSchema = z.object({
  unit: z.enum(["cm", "inch"]).default("cm"),
  bust: z
    .number({ invalid_type_error: "يرجى إدخال محيط الصدر كرقم" })
    .min(50, "محيط الصدر يجب ألا يقل عن 50 سم")
    .max(180, "محيط الصدر يجب ألا يتجاوز 180 سم"),
  waist: z
    .number({ invalid_type_error: "يرجى إدخال محيط الخصر كرقم" })
    .min(40, "محيط الخصر يجب ألا يقل عن 40 سم")
    .max(160, "محيط الخصر يجب ألا يتجاوز 160 سم"),
  hips: z
    .number({ invalid_type_error: "يرجى إدخال محيط الأرداف/الورك كرقم" })
    .min(50, "محيط الورك يجب ألا يقل عن 50 سم")
    .max(200, "محيط الورك يجب ألا يتجاوز 200 سم"),
  shoulderWidth: z
    .number({ invalid_type_error: "يرجى إدخال عرض الكتفين كرقم" })
    .min(25, "عرض الكتف يجب ألا يقل عن 25 سم")
    .max(65, "عرض الكتف يجب ألا يتجاوز 65 سم"),
  neckCircumference: z.number().min(25).max(60).optional().nullable(),
  frontWaistLength: z.number().min(25).max(70).optional().nullable(),
  backLength: z.number().min(25).max(65).optional().nullable(),
  bustHeight: z.number().min(15).max(45).optional().nullable(),
  bustDistance: z.number().min(10).max(35).optional().nullable(),
  sleeveLength: z.number().min(10).max(90).optional().nullable(),
  armCircumference: z.number().min(15).max(60).optional().nullable(),
  wristCircumference: z.number().min(10).max(30).optional().nullable(),
  skirtLength: z.number().min(20).max(140).optional().nullable(),
  dressLength: z.number().min(40).max(180).optional().nullable(),
  thighCircumference: z.number().min(30).max(100).optional().nullable(),
  fabricType: z.enum(["woven", "stretch"]).default("woven"),
  easeAllowance: z.number().min(0).max(20).default(4.0),
  notes: z.string().optional().nullable(),
});

export const createClientWithMeasurementsSchema = clientSchema.extend({
  measurements: measurementSchema,
});

export type CreateClientWithMeasurementsInput = z.infer<typeof createClientWithMeasurementsSchema>;
