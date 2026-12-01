import { useEffect, useRef, useState } from "react";
import { ArrowLeft2, ArrowRight2, CloseCircle, ShieldTick } from "iconsax-react";
import { buildFareTimeline, type FareSettings } from "../../utils/fareAdjustment";
import { validRideSettings, type RideState } from "../../utils/rideSimulation";
import { ridePrototypeText as t, rideMoney, rideNumber } from "../../content/ride-prototype";

export function FareSlider({ id, label, value, min, max, step, onChange, marks = false }: {
  id: string; label: string; value: number; min: number; max: number; step: number;
  onChange: (value: number) => void; marks?: boolean;
}) {
  const progress = (value - min) / (max - min) * 100;
  return (
    <div className="ride-slider">
      <div className="ride-slider-label"><label htmlFor={id}>{label}</label><output htmlFor={id}>{rideMoney(value)}</output></div>
      <div className="ride-slider-track">
        <span className="ride-slider-fill" style={{ width: `calc((100% - 28px) * ${progress / 100})` }} />
        {marks && <span className="ride-slider-marks" aria-hidden="true">{[0, 1, 2, 3, 4].map((mark) => <i key={mark} />)}</span>}
        <input id={id} type="range" min={min} max={max} step={step} value={value}
          aria-valuetext={rideMoney(value)} onChange={(event) => onChange(Number(event.target.value))} />
        <span className="ride-slider-thumb" aria-hidden="true" style={{ insetInlineStart: `calc(14px + (100% - 28px) * ${progress / 100})` }}>
          <ArrowRight2 size="11" color="currentColor" /><ArrowLeft2 size="11" color="currentColor" />
        </span>
      </div>
    </div>
  );
}

function SegmentedControl({ label, values, value, onChange, unit, disabledValue }: {
  label: string; values: readonly number[]; value: number; onChange: (value: number) => void;
  unit: string; disabledValue?: (value: number) => boolean;
}) {
  return <fieldset className="ride-segment-field"><legend>{label}</legend><div className="ride-segments">
    {values.map((option) => <label key={option} className={value === option ? "is-selected" : ""}>
      <input type="radio" name={label} value={option} checked={value === option} disabled={disabledValue?.(option)} onChange={() => onChange(option)} />
      <span>{rideNumber(option)} <small>{unit}</small></span>
    </label>)}
  </div></fieldset>;
}

export function FareProgressChart({ settings }: { settings: FareSettings }) {
  const entries = buildFareTimeline(settings);
  const x = (minute: number) => 290 - minute / settings.maximumWait * 266;
  const y = (fare: number) => 104 - (fare - settings.initialFare) / Math.max(1, settings.maximumFare - settings.initialFare) * 76;
  let path = `M ${x(0)} ${y(settings.initialFare)}`;
  entries.slice(1).forEach((entry) => { path += ` H ${x(entry.minute)} V ${y(entry.fare)}`; });
  return <figure className="ride-chart">
    <figcaption>{t.progression}</figcaption>
    <div className="ride-chart-bounds"><span>{rideMoney(settings.initialFare)}</span><span>{rideMoney(settings.maximumFare)}</span></div>
    <svg viewBox="0 0 314 148" role="img" aria-label={t.chartDescription}>
      {[28, 66, 104].map((height) => <line key={height} x1="24" x2="290" y1={height} y2={height} className="ride-chart-grid" />)}
      <path d={path} className="ride-chart-line" />
      {entries.map((entry) => <circle key={entry.minute} cx={x(entry.minute)} cy={y(entry.fare)} r="3" className="ride-chart-point">
        <title>{t.minute} {rideNumber(entry.minute)}: {rideMoney(entry.fare)}</title>
      </circle>)}
      {[0, Math.floor(settings.maximumWait / 2), settings.maximumWait].map((minute) => <text key={minute} x={x(minute)} y="128" textAnchor="middle">{rideNumber(minute)}</text>)}
    </svg>
    <span className="ride-chart-axis">{t.timeAxis}</span>
    <table className="sr-only"><caption>{t.chartDescription}</caption><thead><tr><th>{t.timeAxis}</th><th>{t.amountAxis}</th></tr></thead>
      <tbody>{entries.map((entry) => <tr key={entry.minute}><th>{rideNumber(entry.minute)}</th><td>{rideMoney(entry.fare)}</td></tr>)}</tbody>
    </table>
  </figure>;
}

export function AutoFareSettingsSheet({ state, onClose, onSave }: {
  state: RideState; onClose: () => void; onSave: (settings: FareSettings) => void;
}) {
  const [draft, setDraft] = useState({ ...state.settings });
  const [error, setError] = useState("");
  const sheetRef = useRef<HTMLDivElement>(null);
  const minimum = state.fare;
  const elapsedInSearch = state.elapsed - state.searchStartedAt;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    sheetRef.current?.focus({ preventScroll: true });
    return () => { if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  const update = (key: keyof FareSettings, value: number) => { setDraft((current) => ({ ...current, [key]: value })); setError(""); };
  return <div className="ride-sheet-layer">
    <button type="button" tabIndex={-1} className="ride-sheet-overlay" onClick={onClose} aria-label={t.close} />
    <div ref={sheetRef} className="ride-sheet" role="dialog" aria-modal="true" aria-labelledby="ride-settings-title" aria-describedby="ride-settings-description" tabIndex={-1}
      onKeyDown={(event) => {
        if (event.key === "Escape") { event.stopPropagation(); onClose(); }
        if (event.key !== "Tab") return;
        const controls = Array.from(sheetRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), summary') ?? [])
          .filter((element) => element.getClientRects().length > 0);
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === sheetRef.current)) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}>
      <span className="ride-sheet-handle" aria-hidden="true" />
      <header className="ride-sheet-heading"><h4 id="ride-settings-title">{t.automatic}</h4><button className="ride-icon-button" type="button" aria-label={t.close} onClick={onClose}><CloseCircle size="23" color="currentColor" /></button></header>
      <form className="ride-sheet-scroll" onSubmit={(event) => event.preventDefault()}>
        <p id="ride-settings-description">{t.settingsDescription}</p>
        <FareSlider id="ride-maximum" label={t.maximum} min={draft.initialFare} max={draft.initialFare + 1_000_000} step={50_000} value={draft.maximumFare} onChange={(value) => {
          if (value < minimum) { setError(t.minimumError); return; }
          update("maximumFare", value);
        }} />
        {state.status === "searching" && <small className="ride-muted">{t.lockedFare} {t.paused}</small>}
        <SegmentedControl label={t.waiting} values={[5, 10, 15]} value={draft.maximumWait} onChange={(value) => update("maximumWait", value)} unit={t.minute}
          disabledValue={(value) => state.status === "searching" && value <= elapsedInSearch} />
        <details className="ride-advanced"><summary>{t.advanced}<ArrowLeft2 size="16" color="currentColor" /></summary>
          <SegmentedControl label={t.interval} values={[1, 2, 3]} value={draft.interval} onChange={(value) => update("interval", value)} unit={t.minute} />
          <SegmentedControl label={t.increase} values={[50_000, 100_000, 150_000]} value={draft.increase} onChange={(value) => update("increase", value)} unit={t.currency} />
        </details>
        <FareProgressChart settings={draft} />
        <p className="ride-trust"><ShieldTick size="21" color="currentColor" /><span>{t.trust}</span></p>
        {error && <p className="ride-error" role="alert">{error}</p>}
      </form>
      <footer className="ride-sheet-footer"><button type="button" className="ride-primary" onClick={() => {
        if (!validRideSettings(draft, minimum) || (state.status === "searching" && draft.maximumWait <= elapsedInSearch)) { setError(t.invalid); return; }
        onSave(draft);
      }}>{t.confirm}</button></footer>
    </div>
  </div>;
}
