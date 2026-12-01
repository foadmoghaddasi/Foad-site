export const fareDefaults = {
  initialFare: 120_000,
  maximumWait: 10,
  interval: 2,
  increase: 10_000,
  maximumFare: 160_000,
};

export type FareSettings = typeof fareDefaults;
export type FareField = keyof FareSettings;
export type FareError = "wholeNumber" | "range" | "belowInitial";

// Demo bounds keep the preview small and its arithmetic safe. These are not
// claims about Snapp's pricing rules or supported waiting times.
export const fareLimits: Record<FareField, { min: number; max: number }> = {
  initialFare: { min: 1, max: 1_000_000_000 },
  maximumWait: { min: 1, max: 120 },
  interval: { min: 1, max: 120 },
  increase: { min: 1, max: 1_000_000_000 },
  maximumFare: { min: 1, max: 1_000_000_000 },
};

export const fareFields = Object.keys(fareDefaults) as FareField[];

export const parseFareInput = (raw: string): number => {
  const normalized = raw
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[,٬\s]/g, "");
  return /^\d+$/.test(normalized) ? Number(normalized) : NaN;
};

export const validateFareSettings = (settings: FareSettings) => {
  const errors: Partial<Record<FareField, FareError>> = {};
  for (const field of fareFields) {
    const value = settings[field];
    if (!Number.isSafeInteger(value)) errors[field] = "wholeNumber";
    else if (value < fareLimits[field].min || value > fareLimits[field].max) errors[field] = "range";
  }
  if (!errors.maximumFare && !errors.initialFare && settings.maximumFare < settings.initialFare) {
    errors.maximumFare = "belowInitial";
  }
  return errors;
};

export const fareAtMinute = (settings: FareSettings, minute: number, enabled = true): number => {
  // Expiry takes precedence over a price adjustment at that same instant.
  const activeMinute = Math.max(0, Math.min(Math.floor(minute), settings.maximumWait - 1));
  const steps = enabled ? Math.floor(activeMinute / settings.interval) : 0;
  return Math.min(settings.maximumFare, settings.initialFare + steps * settings.increase);
};

export type FareTimelineEvent = "start" | "increase" | "hold" | "expired" | "matched";
export type FareTimelineEntry = { minute: number; fare: number; event: FareTimelineEvent };
export type FareRun = { minute: number; status: "ready" | "running" | "matched" | "expired" };

export const advanceFareSimulation = (run: FareRun, maximumWait: number): FareRun => {
  if (run.status !== "running") return run;
  const minute = Math.min(run.minute + 1, maximumWait);
  return { minute, status: minute >= maximumWait ? "expired" : "running" };
};

export const buildFareTimeline = (
  settings: FareSettings,
  enabled = true,
  acceptedAt?: number,
): FareTimelineEntry[] => {
  if (Object.keys(validateFareSettings(settings)).length) return [];
  const matched = acceptedAt !== undefined && Number.isFinite(acceptedAt)
    && acceptedAt >= 0 && acceptedAt < settings.maximumWait;
  const endAt = matched ? Math.floor(acceptedAt) : settings.maximumWait;
  const entries: FareTimelineEntry[] = [{ minute: 0, fare: settings.initialFare, event: "start" }];
  if (enabled) {
    for (let minute = settings.interval; minute < settings.maximumWait && minute <= endAt; minute += settings.interval) {
      const fare = fareAtMinute(settings, minute);
      entries.push({ minute, fare, event: fare > entries[entries.length - 1].fare ? "increase" : "hold" });
    }
  }
  const last = entries[entries.length - 1];
  const event = matched ? "matched" : "expired";
  if (last.minute === endAt) last.event = event;
  else entries.push({ minute: endAt, fare: fareAtMinute(settings, endAt, enabled), event });
  return entries;
};
