import type { FareSettings } from "./fareAdjustment";

// All prices are hypothetical IRR. This reducer never calls a ride service.
export const rideDefaults: FareSettings = {
  initialFare: 1_280_000, maximumFare: 1_680_000,
  maximumWait: 10, interval: 2, increase: 100_000,
};
export type RideScenario = "found" | "none";
export type RideStatus = "selection" | "searching" | "accepted" | "timeout" | "cancelled";
export type RideState = {
  settings: FareSettings; enabled: boolean; scenario: RideScenario; status: RideStatus;
  fare: number; elapsed: number; increases: number; nextAt: number | null;
  deadline: number; searchStartedAt: number;
};
export const createRideState = (scenario: RideScenario = "found"): RideState => ({
  settings: { ...rideDefaults }, enabled: false, scenario, status: "selection",
  fare: rideDefaults.initialFare, elapsed: 0, increases: 0, nextAt: null,
  deadline: rideDefaults.maximumWait, searchStartedAt: 0,
});
export function validRideSettings(settings: FareSettings, minimumFare = settings.initialFare) {
  return Object.values(settings).every(Number.isSafeInteger)
    && settings.initialFare >= rideDefaults.initialFare && settings.initialFare <= 1_680_000
    && settings.maximumFare >= Math.max(settings.initialFare, minimumFare)
    && settings.maximumFare <= settings.initialFare + 1_000_000
    && (settings.maximumFare - settings.initialFare) % 50_000 === 0
    && [5, 10, 15].includes(settings.maximumWait)
    && [1, 2, 3].includes(settings.interval)
    && [50_000, 100_000, 150_000].includes(settings.increase);
}
export type RideAction =
  | { type: "tick" | "start" | "stop" | "cancel" | "continue" | "reset" }
  | { type: "manual"; fare: number }
  | { type: "save"; settings: FareSettings }
  | { type: "scenario"; scenario: RideScenario };

export function rideReducer(state: RideState, action: RideAction): RideState {
  switch (action.type) {
    case "reset": return createRideState(state.scenario);
    case "scenario": return state.status === "searching" ? state : { ...state, scenario: action.scenario };
    case "manual": {
      if (state.status !== "selection" || !Number.isSafeInteger(action.fare)
        || action.fare < 1_280_000 || action.fare > 1_680_000 || (action.fare - 1_280_000) % 100_000 !== 0) return state;
      const difference = action.fare - state.settings.initialFare;
      return { ...state, fare: action.fare, settings: { ...state.settings, initialFare: action.fare,
        maximumFare: state.settings.maximumFare + difference } };
    }
    case "save": {
      if (!validRideSettings(action.settings, state.fare) || action.settings.initialFare !== state.settings.initialFare
        || (state.status === "searching" && state.searchStartedAt + action.settings.maximumWait <= state.elapsed)) return state;
      return { ...state, settings: { ...action.settings }, enabled: true,
        deadline: state.searchStartedAt + action.settings.maximumWait,
        nextAt: state.status === "searching" ? state.elapsed + action.settings.interval : null };
    }
    case "start": return state.status !== "selection" ? state : {
      ...state, status: "searching", elapsed: 0, increases: 0, fare: state.settings.initialFare,
      searchStartedAt: 0, deadline: state.settings.maximumWait, nextAt: state.enabled ? state.settings.interval : null,
    };
    case "stop": return { ...state, enabled: false, nextAt: null };
    case "cancel": return state.status !== "searching" ? state : { ...state, status: "cancelled", nextAt: null };
    case "continue": return state.status !== "timeout" ? state : { ...state, status: "searching",
      searchStartedAt: state.elapsed, deadline: state.elapsed + state.settings.maximumWait,
      nextAt: state.enabled ? state.elapsed + state.settings.interval : null };
    case "tick": {
      if (state.status !== "searching") return state;
      const elapsed = state.elapsed + 1;
      // Expiration wins over acceptance and increases at the same instant.
      if (elapsed >= state.deadline) return { ...state, elapsed: state.deadline, status: "timeout", nextAt: null };
      const adjusting = state.enabled && state.nextAt !== null && elapsed >= state.nextAt;
      const fare = adjusting ? Math.min(state.settings.maximumFare, state.fare + state.settings.increase) : state.fare;
      const accepted = state.scenario === "found" && elapsed >= 6;
      return { ...state, elapsed, fare, increases: state.increases + Number(fare > state.fare),
        status: accepted ? "accepted" : "searching",
        nextAt: accepted || !state.enabled || fare >= state.settings.maximumFare ? null
          : adjusting ? elapsed + state.settings.interval : state.nextAt };
    }
  }
}
