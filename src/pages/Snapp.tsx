import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Reveal from "../components/Reveal";
import SEO, { SITE_URL } from "../components/SEO";
import SnappImage from "../components/SnappImage";
import { useLanguage } from "../context/LanguageContext";
import { SNAPP_PATH, snappContent } from "../content/snapp";
import { snappAssets } from "../content/snapp-assets";
import "./Snapp.css";

export default function Snapp() {
  const { language, isFa, direction } = useLanguage();
  const content = snappContent[language];
  const { context, hesitation, sharing, solution, twist, takeaway } = content.sections;
  const languageQuery = isFa ? "?lang=fa" : "";
  const caseStudiesUrl = `/${languageQuery}#case-studies`;
  const path = `${SNAPP_PATH}${languageQuery}`;

  return (
    <div className="snapp-page" dir={direction}>
      <SEO
        title={content.pageTitle}
        description={content.summary}
        path={path}
        type="article"
        locale={isFa ? "fa_IR" : "en_US"}
        image={snappAssets.cover.src}
        imageAlt={snappAssets.cover.src ? content.images.cover.alt : undefined}
        structuredData={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: content.title,
            description: content.summary,
            inLanguage: language,
            mainEntityOfPage: `${SITE_URL}${path}`,
            ...(snappAssets.cover.src && { image: new URL(snappAssets.cover.src, SITE_URL).toString() }),
            author: { "@type": "Person", name: "Foad Moghaddasi", url: SITE_URL },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: content.home, item: `${SITE_URL}/${languageQuery}` },
              { "@type": "ListItem", position: 2, name: content.caseStudies, item: `${SITE_URL}${caseStudiesUrl}` },
              { "@type": "ListItem", position: 3, name: content.brand, item: `${SITE_URL}${path}` },
            ],
          },
        ]}
      />
      <Navbar />
      <main className="snapp-shell">
        <article aria-labelledby="snapp-title">
          <header className="snapp-hero">
            <div>
              <p className="snapp-eyebrow">{content.category}</p>
              <h1 id="snapp-title">{content.title}</h1>
              <p className="snapp-summary">{content.summary}</p>
              <ul className="snapp-tags" aria-label={content.tagsLabel}>
                {content.tags.map((tag) => <li key={tag}>{tag}</li>)}
              </ul>
            </div>
            <SnappImage asset="cover" priority />
          </header>

          <div className="snapp-story">
            <section className="snapp-section" aria-labelledby="snapp-context">
              <Reveal>
                <p className="snapp-eyebrow">{context.eyebrow}</p>
                <h2 id="snapp-context">{context.title}</h2>
                {context.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </Reveal>
            </section>

            <section className="snapp-section" aria-labelledby="snapp-hesitation">
              <Reveal>
                <p className="snapp-eyebrow">{hesitation.eyebrow}</p>
                <h2 id="snapp-hesitation">{hesitation.title}</h2>
                <p>{hesitation.intro}</p>
                <div className="snapp-questions">
                  {hesitation.questions.map((question) => <p key={question}>{question}</p>)}
                </div>
                {hesitation.reflections.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </Reveal>
            </section>

            <section className="snapp-section" aria-labelledby="snapp-sharing">
              <Reveal>
                <p className="snapp-eyebrow">{sharing.eyebrow}</p>
                <h2 id="snapp-sharing">{sharing.title}</h2>
                {sharing.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <SnappImage asset="linkedin" />
              </Reveal>
            </section>

            <section className="snapp-section" aria-labelledby="snapp-solution">
              <Reveal>
                <p className="snapp-eyebrow">{solution.eyebrow}</p>
                <h2 id="snapp-solution">{solution.title}</h2>
                {solution.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </Reveal>
              <div className="snapp-comparison">
                <Reveal className="snapp-comparison-panel">
                  <p className="snapp-eyebrow">{solution.before}</p>
                  <h3>{solution.beforeTitle}</h3>
                  <p>{solution.beforeText}</p>
                  <SnappImage asset="original" />
                </Reveal>
                <span className="snapp-comparison-arrow" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14m-6-6 6 6-6 6" />
                  </svg>
                </span>
                <Reveal className="snapp-comparison-panel snapp-proposal" delay={70}>
                  <p className="snapp-eyebrow">{solution.after}</p>
                  <h3>{solution.afterTitle}</h3>
                  <p>{solution.afterText}</p>
                  <SnappImage asset="proposed" />
                </Reveal>
              </div>
              <p className="snapp-note">{solution.note}</p>
            </section>
          </div>

          <section className="snapp-twist" aria-labelledby="snapp-twist">
            <Reveal>
              <p className="snapp-eyebrow">{twist.eyebrow}</p>
              <h2 id="snapp-twist">{twist.title}</h2>
              <p className="snapp-discovery">{twist.discovery}</p>
              <div className="snapp-twist-copy">
                {twist.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
              <p className="snapp-twist-reflection">{twist.reflection}</p>
            </Reveal>
          </section>

          <section className="snapp-story snapp-section" aria-labelledby="snapp-takeaway">
            <Reveal>
              <p className="snapp-eyebrow">{takeaway.eyebrow}</p>
              <h2 id="snapp-takeaway">{takeaway.title}</h2>
              {takeaway.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <blockquote className="snapp-statement"><p>{takeaway.statement}</p></blockquote>
            </Reveal>
          </section>
        </article>
        <Link className="snapp-back-link" to={caseStudiesUrl}>{content.back}</Link>
      </main>
      <div className="snapp-footer"><Footer /></div>
    </div>
  );
}
