import { useEffect, useReducer, useRef, useState } from "react";
import { TickCircle } from "iconsax-react";
import { useLanguage } from "../context/LanguageContext";
import { automaticFareContent } from "../content/automatic-fare";
import { ridePrototypeText as t } from "../content/ride-prototype";
import { createRideState, rideReducer } from "../utils/rideSimulation";
import { AutoFareSettingsSheet } from "./ride-prototype/FareControls";
import { RideResultScreen, RideSelection, SearchingScreen } from "./ride-prototype/RideScreens";
import "./ride-prototype/RidePrototype.css";

export default function AutomaticFarePrototype() {
  const { language } = useLanguage();
  const text = automaticFareContent[language].prototype;
  const [state, dispatch] = useReducer(rideReducer, undefined, () => createRideState());
  const [sheetOpen, setSheetOpen] = useState(false);
  const screenRef = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (state.status !== "searching" || sheetOpen) return;
    const timer = window.setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => window.clearInterval(timer);
  }, [state.status, sheetOpen]);

  useEffect(() => {
    setToast(state.increases > 0);
    if (!state.increases) return;
    const timer = window.setTimeout(() => setToast(false), 850);
    return () => window.clearTimeout(timer);
  }, [state.increases]);

  useEffect(() => {
    // Focus the new screen without scrolling the story or resetting on locale changes.
    if (state.status !== "selection") screenRef.current?.focus({ preventScroll: true });
  }, [state.status]);

  const props = { state, dispatch, onEdit: () => setSheetOpen(true) };
  return (
    <div className="ride-prototype" aria-labelledby="ride-prototype-title">
      <header className="ride-prototype-intro"><p className="snapp-eyebrow">{text.concept}</p><h3 id="ride-prototype-title">{text.title}</h3><p>{text.description}</p></header>
      <div className="ride-prototype-layout">
        <aside className="ride-prototype-context">
          <ul className="ride-principles">{text.principles.map((principle) => <li key={principle}><TickCircle size="22" color="currentColor" variant="Broken" /><span>{principle}</span></li>)}</ul>
          <p className="snapp-note">{text.speed}</p>
          <p className="snapp-note">{text.scenarioNote}</p>
        </aside>
        <div className="ride-phone" dir="rtl" lang="fa" data-ride-status={state.status}>
          <div className="ride-phone-background" inert={sheetOpen}>
            <div className="ride-phone-top" aria-hidden="true"><span /><span className="ride-concept-badge">{t.badge}</span><span /></div>
            <div ref={screenRef} tabIndex={-1} className="ride-screen-focus">
              {state.status === "selection" ? <RideSelection {...props} /> : state.status === "searching" ? <SearchingScreen {...props} /> : <RideResultScreen {...props} />}
            </div>
            <div className="ride-toast" role="status" aria-live="polite">{toast && state.status === "searching" ? t.increased : ""}</div>
          </div>
          {sheetOpen && <AutoFareSettingsSheet state={state} onClose={() => setSheetOpen(false)} onSave={(settings) => { dispatch({ type: "save", settings }); setSheetOpen(false); }} />}
        </div>
      </div>
      <p className="snapp-note ride-prototype-caption">{text.note}</p>
    </div>
  );
}
