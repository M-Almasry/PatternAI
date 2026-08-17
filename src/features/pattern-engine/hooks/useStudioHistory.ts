"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type {
  GarmentType,
  NecklineVariant,
  SleeveVariant,
  PatternAnnotation,
} from "../types";
import type { CircleSkirtType } from "../designs/circleSkirt";

export interface StudioSnapshot {
  garmentType: GarmentType;
  selectedClientId: string;
  waist: number;
  hips: number;
  bust: number;
  shoulder: number;
  backLength: number;
  skirtLength: number;
  dressLength: number;
  sleeveLength: number;
  armCircumference: number;
  wristCircumference: number;
  trouserLength: number;
  crotchDepth: number;
  trouserHemWidth: number;
  abayaLength: number;
  abayaFlareWidth: number;
  isAbayaOpenFront: boolean;
  flareAngle: number;
  underBust: number;
  circleType: CircleSkirtType;
  necklineVariant: NecklineVariant;
  sleeveVariant: SleeveVariant;
  seamAllowanceMm: number;
  annotations: PatternAnnotation[];
  savedAt?: string;
}

export interface NamedSnapshot {
  id: string;
  name: string;
  snapshot: StudioSnapshot;
  createdAt: string;
}

const STORAGE_KEY = "patternai_studio_autosave_v2";
const MILESTONES_KEY = "patternai_studio_milestones_v2";
const MAX_HISTORY = 40;
const DEBOUNCE_MS = 650; // Idle rest time before grouping continuous adjustments into one undo step

export function useStudioHistory(initialSnapshot: StudioSnapshot) {
  const [past, setPast] = useState<StudioSnapshot[]>([]);
  const [present, setPresent] = useState<StudioSnapshot>(initialSnapshot);
  const [future, setFuture] = useState<StudioSnapshot[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<Date>(new Date());
  const [milestones, setMilestones] = useState<NamedSnapshot[]>([]);

  const isPerformingHistoryAction = useRef(false);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const interactionBaseSnapshotRef = useRef<StudioSnapshot | null>(null);

  // 1. Initial Load: Hydrate from localStorage if available
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const saved: StudioSnapshot = JSON.parse(raw);
          if (saved && saved.garmentType) {
            setPresent((prev) => ({
              ...prev,
              ...saved,
              annotations: saved.annotations || [],
            }));
            setLastSavedTime(new Date(saved.savedAt || Date.now()));
          }
        }

        const rawMilestones = localStorage.getItem(MILESTONES_KEY);
        if (rawMilestones) {
          setMilestones(JSON.parse(rawMilestones));
        }
      } catch (e) {
        console.warn("Could not load autosaved studio state", e);
      } finally {
        setIsHydrated(true);
      }
    }
  }, []);

  // 2. Persist to localStorage whenever present state changes
  useEffect(() => {
    if (!isHydrated || typeof window === "undefined") return;

    try {
      const toSave: StudioSnapshot = {
        ...present,
        savedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      setLastSavedTime(new Date());
    } catch (e) {
      console.warn("Could not persist studio autosave", e);
    }
  }, [present, isHydrated]);

  // Flush any pending debounced interaction into history
  const flushDebounce = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (interactionBaseSnapshotRef.current) {
      const base = interactionBaseSnapshotRef.current;
      setPast((prevPast) => {
        const newPast = [...prevPast, base];
        return newPast.length > MAX_HISTORY ? newPast.slice(newPast.length - MAX_HISTORY) : newPast;
      });
      setFuture([]);
      interactionBaseSnapshotRef.current = null;
    }
  }, []);

  // 3. Record an action into history with intelligent debounced grouping
  const recordStep = useCallback(
    (newSnapshot: Partial<StudioSnapshot>, immediate = false) => {
      if (isPerformingHistoryAction.current) return;

      if (immediate) {
        // Flush existing continuous interaction if any
        flushDebounce();

        setPresent((currentPresent) => {
          const updated: StudioSnapshot = {
            ...currentPresent,
            ...newSnapshot,
          };

          if (JSON.stringify(currentPresent) === JSON.stringify(updated)) {
            return currentPresent;
          }

          setPast((prevPast) => {
            const newPast = [...prevPast, currentPresent];
            return newPast.length > MAX_HISTORY ? newPast.slice(newPast.length - MAX_HISTORY) : newPast;
          });
          setFuture([]);

          return updated;
        });
        return;
      }

      // Continuous change (e.g. spamming +, slider drag, repeated measurement tweaks)
      setPresent((currentPresent) => {
        const updated: StudioSnapshot = {
          ...currentPresent,
          ...newSnapshot,
        };

        if (JSON.stringify(currentPresent) === JSON.stringify(updated)) {
          return currentPresent;
        }

        // Remember the base snapshot BEFORE this continuous stream of adjustments started
        if (!interactionBaseSnapshotRef.current) {
          interactionBaseSnapshotRef.current = currentPresent;
        }

        // Reset debounce timer
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = setTimeout(() => {
          if (interactionBaseSnapshotRef.current) {
            const base = interactionBaseSnapshotRef.current;
            setPast((prevPast) => {
              const newPast = [...prevPast, base];
              return newPast.length > MAX_HISTORY ? newPast.slice(newPast.length - MAX_HISTORY) : newPast;
            });
            setFuture([]);
            interactionBaseSnapshotRef.current = null;
          }
          debounceTimerRef.current = null;
        }, DEBOUNCE_MS);

        return updated;
      });
    },
    [flushDebounce]
  );

  // 4. Undo action (Handles both in-flight interactions and committed history)
  const undo = useCallback((): StudioSnapshot | null => {
    // If user is spamming and hits undo before the idle timer fires
    if (interactionBaseSnapshotRef.current) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      const targetBase = interactionBaseSnapshotRef.current;
      interactionBaseSnapshotRef.current = null;

      isPerformingHistoryAction.current = true;
      setFuture((prevFuture) => [present, ...prevFuture]);
      setPresent(targetBase);

      setTimeout(() => {
        isPerformingHistoryAction.current = false;
      }, 50);

      return targetBase;
    }

    if (past.length === 0) return null;

    const previous = past[past.length - 1];
    if (!previous) return null;

    isPerformingHistoryAction.current = true;
    const newPast = past.slice(0, past.length - 1);

    setPast(newPast);
    setFuture((prevFuture) => [present, ...prevFuture]);
    setPresent(previous);

    setTimeout(() => {
      isPerformingHistoryAction.current = false;
    }, 50);

    return previous;
  }, [past, present]);

  // 5. Redo action
  const redo = useCallback((): StudioSnapshot | null => {
    // Flush any pending interaction before redoing
    flushDebounce();

    if (future.length === 0) return null;

    const next = future[0];
    if (!next) return null;

    isPerformingHistoryAction.current = true;
    const newFuture = future.slice(1);

    setPast((prevPast) => [...prevPast, present]);
    setFuture(newFuture);
    setPresent(next);

    setTimeout(() => {
      isPerformingHistoryAction.current = false;
    }, 50);

    return next;
  }, [future, present, flushDebounce]);

  // 6. Save a named Milestone
  const saveMilestone = useCallback(
    (name: string) => {
      flushDebounce();
      const newMilestone: NamedSnapshot = {
        id: `ms_${Date.now()}`,
        name: name.trim() || `نسخة مسودة ${milestones.length + 1}`,
        snapshot: { ...present },
        createdAt: new Date().toISOString(),
      };

      const updated = [newMilestone, ...milestones].slice(0, 15);
      setMilestones(updated);
      try {
        localStorage.setItem(MILESTONES_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn("Could not save milestone", e);
      }
      return newMilestone;
    },
    [present, milestones, flushDebounce]
  );

  // 7. Restore a named Milestone
  const restoreMilestone = useCallback(
    (milestone: NamedSnapshot) => {
      recordStep(milestone.snapshot, true);
    },
    [recordStep]
  );

  // 8. Delete a milestone
  const deleteMilestone = useCallback(
    (id: string) => {
      const updated = milestones.filter((m) => m.id !== id);
      setMilestones(updated);
      try {
        localStorage.setItem(MILESTONES_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn("Could not delete milestone", e);
      }
    },
    [milestones]
  );

  return {
    state: present,
    recordStep,
    undo,
    redo,
    canUndo: past.length > 0 || interactionBaseSnapshotRef.current !== null,
    canRedo: future.length > 0,
    undoCount: past.length + (interactionBaseSnapshotRef.current ? 1 : 0),
    redoCount: future.length,
    isHydrated,
    lastSavedTime,
    milestones,
    saveMilestone,
    restoreMilestone,
    deleteMilestone,
  };
}
