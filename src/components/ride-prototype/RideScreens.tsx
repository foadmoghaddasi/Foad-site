import type { Dispatch } from "react";
import { ArrowLeft2, Car, Clock, Mobile, Notification, Refresh, Setting4, TickCircle } from "iconsax-react";
import { ridePrototypeText as t, rideMoney, rideNumber } from "../../content/ride-prototype";
import type { RideAction, RideState } from "../../utils/rideSimulation";
import { FareSlider } from "./FareControls";

type ScreenProps = { state: RideState; dispatch: Dispatch<RideAction>; onEdit: () => void };
const minutes = (value: number) => `${rideNumber(value)} ${t.minute}`;

export function AutomationSummary({ state, onEdit, onDisable }: {
  state: RideState; onEdit: () => void; onDisable: () => void;
}) {
  return <div className="ride-automation-summary">
    <div className="ride-summary-heading"><TickCircle size="21" color="currentColor" /><strong>{t.enabled}</strong><button type="button" className="ride-text-button" onClick={onEdit}>{t.edit}</button></div>
    <dl className="ride-detail-list"><div><dt>{t.maximum}</dt><dd>{rideMoney(state.settings.maximumFare)}</dd></div>
      <div><dt>{t.searchLimit}</dt><dd>{minutes(state.settings.maximumWait)}</dd></div></dl>
    <button type="button" className="ride-text-button ride-disable-button" onClick={onDisable}>{t.disable}</button>
  </div>;
}

export function RideSelection({ state, dispatch, onEdit }: ScreenProps) {
  return <div className="ride-screen ride-selection">
    <header className="ride-screen-heading"><h3>{t.selection}</h3><p>{t.subtitle}</p></header>
    <div className="ride-selected-card">
      <div className="ride-service-row"><span className="ride-car-icon"><Car size="31" color="currentColor" variant="Broken" /></span>
        <div><h4>{t.name}</h4><span className="ride-muted">{t.economy}</span></div><strong>{rideMoney(state.settings.initialFare)}</strong></div>
      {!state.enabled && <div className="ride-white-panel">
        <FareSlider id="ride-manual-fare" label={t.base} value={state.settings.initialFare} min={1_280_000} max={1_680_000} step={100_000} marks
          onChange={(fare) => dispatch({ type: "manual", fare })} />
        <button type="button" className="ride-settings-entry" onClick={onEdit}><Setting4 size="20" color="currentColor" /><span>{t.automatic}</span><ArrowLeft2 size="17" color="currentColor" /></button>
      </div>}
      {state.enabled && <AutomationSummary state={state} onEdit={onEdit} onDisable={() => dispatch({ type: "stop" })} />}
    </div>
    <div className="ride-secondary-card" aria-disabled="true">
      <Car size="30" color="currentColor" variant="Broken" /><div><h4>{t.eco}</h4><small>{t.unavailable}</small></div><strong>{rideMoney(1_630_000)}</strong>
    </div>
    <div className="ride-screen-bottom"><button type="button" className="ride-primary" onClick={() => dispatch({ type: "start" })}>{t.request}</button></div>
  </div>;
}

export function RadarAnimation() {
  return <svg className="ride-radar" viewBox="0 0 180 180" aria-hidden="true">
    {[78, 54, 30].map((radius) => <circle key={radius} cx="90" cy="90" r={radius} className="ride-radar-ring" />)}
    <g className="ride-radar-sweep"><path d="M90 90 L90 12 A78 78 0 0 1 157.55 51 Z" /><line x1="90" y1="90" x2="90" y2="12" /></g>
    {[[49, 65], [125, 113], [111, 32]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="3.5" className="ride-radar-dot" />)}
    <circle cx="90" cy="90" r="7" className="ride-radar-center" />
  </svg>;
}

export function SearchingScreen({ state, dispatch, onEdit }: ScreenProps) {
  const capped = state.enabled && state.fare >= state.settings.maximumFare;
  return <div className="ride-screen ride-searching">
    <RadarAnimation />
    <header className="ride-screen-heading"><h3>{t.searching}</h3><p>{t.elapsed}: {minutes(state.elapsed)}</p></header>
    <div className="ride-current-fare" role="status" aria-live="polite" aria-atomic="true"><span>{t.current}</span><strong className="ride-fare-change" key={state.fare}>{rideMoney(state.fare)}</strong></div>
    <div className="ride-search-status" role="status" aria-live="polite" aria-atomic="true">
      <div className="ride-status-heading"><Refresh size="21" color="currentColor" /><strong>{state.enabled ? t.enabled : t.disabled}</strong></div>
      <dl className="ride-detail-list">
        {state.enabled && !capped && state.nextAt !== null && state.nextAt < state.deadline && <div><dt>{t.next}</dt><dd>{minutes(state.nextAt - state.elapsed)} {t.later}</dd></div>}
        <div><dt>{t.maximum}</dt><dd>{rideMoney(state.settings.maximumFare)}</dd></div>
        <div><dt>{t.remaining}</dt><dd>{minutes(state.deadline - state.elapsed)}</dd></div>
      </dl>
      {capped && <p>{t.capped}</p>}{!state.enabled && <p>{t.stopped}</p>}
    </div>
    <div className="ride-search-actions"><button type="button" className="ride-secondary" onClick={onEdit}>{t.edit}</button>
      {state.enabled && <button type="button" className="ride-text-button" onClick={() => dispatch({ type: "stop" })}>{t.stop}</button>}
      <button type="button" className="ride-text-button ride-danger" onClick={() => dispatch({ type: "cancel" })}>{t.cancel}</button>
    </div>
  </div>;
}

export function RideResultScreen({ state, dispatch, onEdit }: ScreenProps) {
  const accepted = state.status === "accepted", timeout = state.status === "timeout";
  return <div className={`ride-screen ride-result ${accepted ? "ride-success" : ""}`}>
    {accepted && <div className="ride-notification" role="status"><Notification size="20" color="currentColor" /><span>{t.notification}</span></div>}
    <div className="ride-result-icon">{accepted ? <TickCircle size="76" color="currentColor" variant="Broken" /> : <Clock size="64" color="currentColor" variant="Broken" />}</div>
    <header className="ride-screen-heading"><h3>{accepted ? t.accepted : timeout ? t.timeout : t.cancelled}</h3>
      {!accepted && <p>{timeout ? t.timeoutNote : t.cancelledNote}</p>}</header>
    {state.status !== "cancelled" && <div className="ride-result-details">
      <dl className="ride-detail-list"><div><dt>{accepted ? t.finalFare : t.current}</dt><dd>{rideMoney(state.fare)}</dd></div>
        <div><dt>{t.searchTime}</dt><dd>{minutes(state.elapsed)}</dd></div><div><dt>{t.count}</dt><dd>{rideNumber(state.increases)} {t.times}</dd></div></dl>
      <p className="ride-ended"><TickCircle size="18" color="currentColor" />{t.ended}</p>
    </div>}
    {accepted && <div className="ride-pocket"><Mobile size="28" color="currentColor" variant="Broken" /><p>{t.pocket}</p></div>}
    <div className="ride-screen-bottom ride-result-actions">
      {timeout && <><button type="button" className="ride-primary" onClick={() => dispatch({ type: "continue" })}>{t.continue}</button><button type="button" className="ride-secondary" onClick={onEdit}>{t.edit}</button></>}
      <button type="button" className={timeout ? "ride-text-button" : "ride-primary"} onClick={() => dispatch({ type: "reset" })}>{state.status === "cancelled" ? t.back : t.replay}</button>
    </div>
  </div>;
}
