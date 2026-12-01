import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Reveal from "../components/Reveal";
import SEO, { SITE_URL } from "../components/SEO";
import AutomaticFareImage from "../components/AutomaticFareImage";
import AutomaticFarePrototype from "../components/AutomaticFarePrototype";
import InteractionFlow from "../components/InteractionFlow";
import UserJourneyComparison from "../components/UserJourneyComparison";
import { useLanguage } from "../context/LanguageContext";
import { AUTOMATIC_FARE_PATH, automaticFareContent } from "../content/automatic-fare";
import { automaticFareAssets } from "../content/automatic-fare-assets";
import "./Snapp.css";
import "./AutomaticFare.css";

function StorySection({ id, content, children }: {
  id: string; content: { title: string; paragraphs: readonly string[] }; children?: ReactNode;
}) {
  return (
    <section className="snapp-section" aria-labelledby={id}>
      <Reveal>
        <h2 id={id}>{content.title}</h2>
        {content.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        {children}
      </Reveal>
    </section>
  );
}

export default function AutomaticFare() {
  const { language, isFa, direction } = useLanguage();
  const content = automaticFareContent[language];
  const { rainy, repetition, solution, control, takeaway } = content.sections;
  const query = isFa ? "?lang=fa" : "";
  const path = `${AUTOMATIC_FARE_PATH}${query}`;
  const caseStudiesUrl = `/${query}#case-studies`;

  return (
    <div className="snapp-page fare-page" dir={direction}>
      <SEO title={content.pageTitle} description={content.description} path={path} type="article"
        locale={isFa ? "fa_IR" : "en_US"} image={automaticFareAssets.cover.src}
        imageAlt={automaticFareAssets.cover.src ? content.images.cover.alt : undefined}
        structuredData={[
          { "@context": "https://schema.org", "@type": "Article", headline: content.title,
            description: content.description, inLanguage: language, mainEntityOfPage: `${SITE_URL}${path}`,
            ...(automaticFareAssets.cover.src && { image: new URL(automaticFareAssets.cover.src, SITE_URL).toString() }),
            author: { "@type": "Person", name: "Foad Moghaddasi", url: SITE_URL } },
          { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: content.home, item: `${SITE_URL}/${query}` },
            { "@type": "ListItem", position: 2, name: content.caseStudies, item: `${SITE_URL}${caseStudiesUrl}` },
            { "@type": "ListItem", position: 3, name: content.breadcrumbTitle, item: `${SITE_URL}${path}` },
          ] },
        ]} />
      <Navbar />
      <main className="snapp-shell">
        <article aria-labelledby="fare-title">
          <header className="snapp-hero">
            <div>
              <p className="snapp-eyebrow">{content.category} · {content.readingTime}</p>
              <h1 id="fare-title">{content.title}</h1>
              <p className="snapp-summary">{content.subtitle}</p>
              <ul className="snapp-tags" aria-label={content.tagsLabel}>{content.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
            </div>
            <AutomaticFareImage asset="cover" priority />
          </header>

          <div className="snapp-story">
            <StorySection id="fare-rainy" content={rainy} />
            <StorySection id="fare-repetition" content={repetition}>
              <InteractionFlow label={repetition.loopLabel} steps={repetition.loop} repeating />
              <p>{repetition.questionIntro}</p>
              <blockquote className="snapp-statement fare-realization"><p>{repetition.question}</p></blockquote>
            </StorySection>

            <section className="snapp-section" aria-labelledby="fare-solution">
              <Reveal>
                <h2 id="fare-solution">{solution.title}</h2>
                {solution.paragraphs.slice(0, -1).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <p>{solution.paragraphs[solution.paragraphs.length - 1]}</p>
                <ul className="fare-preferences">{solution.preferences.map((item) => <li key={item}>{item}</li>)}</ul>
                <p>{solution.explanation}</p>
                <p className="snapp-note fare-concept-note">{content.concept}</p>
              </Reveal>
              <Reveal>
                <p className="fare-pocket-statement">{solution.pocket}</p>
              </Reveal>
              <AutomaticFarePrototype />
            </section>

            <UserJourneyComparison />
            <StorySection id="fare-control" content={control} />
            <StorySection id="fare-takeaway" content={takeaway}>
              <blockquote className="snapp-statement"><p>{takeaway.statement}</p></blockquote>
            </StorySection>
          </div>
        </article>
        <Link className="snapp-back-link" to={caseStudiesUrl}>{content.back}</Link>
      </main>
      <div className="snapp-footer"><Footer /></div>
    </div>
  );
}
