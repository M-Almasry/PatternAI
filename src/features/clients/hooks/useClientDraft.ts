"use client";

import { useState, useEffect, useCallback } from "react";
import type { MeasurementFormData } from "../types";

const DRAFT_KEY = "pattern_ai_measurement_draft_v1";

const DEFAULT_DRAFT: MeasurementFormData = {
  name: "",
  phone: "",
  notes: "",
  unit: "cm",
  bust: 92,
  waist: 72,
  hips: 100,
  shoulderWidth: 40,
  neckCircumference: 36,
  frontWaistLength: 42,
  backLength: 41,
  bustHeight: 26,
  bustDistance: 19,
  sleeveLength: 58,
  armCircumference: 30,
  wristCircumference: 16.5,
  skirtLength: 65,
  dressLength: 110,
  thighCircumference: 56,
  fabricType: "woven",
  easeAllowance: 4.0,
};

export function useClientDraft() {
  const [formData, setFormData] = useState<MeasurementFormData>(DEFAULT_DRAFT);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load draft from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setFormData((prev) => ({ ...prev, ...parsed }));
        setHasSavedDraft(true);
      }
    } catch {
      // ignore
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save to localStorage on change with debounce
  const updateForm = useCallback((updates: Partial<MeasurementFormData>) => {
    setFormData((prev) => {
      const next = { ...prev, ...updates };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(DRAFT_KEY);
      setFormData(DEFAULT_DRAFT);
      setHasSavedDraft(false);
    } catch {
      // ignore
    }
  }, []);

  return {
    formData,
    updateForm,
    clearDraft,
    hasSavedDraft,
    isLoaded,
    resetToDefault: () => setFormData(DEFAULT_DRAFT),
  };
}
