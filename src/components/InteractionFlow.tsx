import { useLanguage } from "../context/LanguageContext";

export default function InteractionFlow({ label, steps, repeating = false }: {
  label: string; steps: readonly string[]; repeating?: boolean;
}) {
  const { isFa } = useLanguage();
  return (
    <figure className={`fare-flow${repeating ? " fare-flow-repeating" : ""}`}>
      <figcaption>{label}</figcaption>
      <ol>
        {steps.map((step, index) => (
          <li key={step}>
            <span>{step}</span>
            {index < steps.length - 1 && <span className="fare-flow-arrow" aria-hidden="true">{isFa ? "←" : "→"}</span>}
          </li>
        ))}
      </ol>
    </figure>
  );
}
