import { Card } from "@heroui/react/card";
import { Mobile, Refresh, TickCircle } from "iconsax-react";
import Reveal from "./Reveal";
import { useLanguage } from "../context/LanguageContext";
import { automaticFareContent } from "../content/automatic-fare";

export default function UserJourneyComparison() {
  const { language, isFa } = useLanguage();
  const text = automaticFareContent[language].comparison;
  const formatNumber = new Intl.NumberFormat(isFa ? "fa-IR" : "en-US").format;
  const journeys = [
    { key: "before", label: text.beforeLabel, title: text.before, steps: text.beforeSteps },
    { key: "after", label: text.afterLabel, title: text.after, steps: text.afterSteps },
  ] as const;

  return (
    <section className="snapp-section fare-journey-section" aria-labelledby="fare-journey-title">
      <Reveal>
        <h2 id="fare-journey-title">{text.title}</h2>
        <p>{text.description}</p>
        <div className="fare-journey-grid">
          {journeys.map((journey) => (
            <Card key={journey.key} variant="transparent" className={`fare-journey-card fare-journey-${journey.key}`}>
              <Card.Header className="fare-journey-heading">
                <p className="fare-journey-label">{journey.label}</p>
                <h3>{journey.title}</h3>
              </Card.Header>
              <Card.Content className="fare-journey-body">
                <ol className="fare-journey-steps" role="list" aria-label={journey.title}>
                  {journey.steps.map((step, index) => {
                    const complete = journey.key === "after" && index === journey.steps.length - 1;
                    return (
                      <li key={`${journey.key}-${index}`} className={complete ? "fare-journey-complete" : undefined}>
                        <span className="fare-journey-marker" aria-hidden="true">
                          {complete ? <TickCircle size="23" color="currentColor" variant="Broken" /> : formatNumber(index + 1)}
                        </span>
                        <span className="fare-journey-step-text">
                          <span className="sr-only">{text.step.replace("{number}", formatNumber(index + 1))}: </span>
                          {step}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                {journey.key === "after" && <div className="fare-journey-pocket"><Mobile size="29" color="currentColor" variant="Broken" aria-hidden="true" /><p>{text.pocket}</p></div>}
                {journey.key === "before" && (
                  <p className="fare-journey-loop">
                    <Refresh size="19" color="currentColor" variant="Broken" aria-hidden="true" />
                    <span>{text.repeat}</span>
                  </p>
                )}
              </Card.Content>
            </Card>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
