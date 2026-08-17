export interface AdjustmentLogItem {
  id: string;
  designId?: string;
  fieldName: string;
  originalValue: string;
  adjustedValue: string;
  note?: string | null;
  createdAt: string | Date;
}
