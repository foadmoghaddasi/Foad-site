import { Button } from "@heroui/react/button";
import { Card } from "@heroui/react/card";
import { Surface } from "@heroui/react/surface";
import { ArrowCircleLeft, ArrowCircleRight } from "iconsax-react";
import { useNavigate } from "react-router-dom";
import Image from "../assets/images/Slide.webp";
import panelImage from "../assets/images/panel-card.webp";
import qursatImage from "../assets/images/qursat-card.webp";
import Reveal from "./Reveal";
import { useLanguage } from "../context/LanguageContext";
import SnappImage from "./SnappImage";
import { SNAPP_PATH, snappContent } from "../content/snapp";
import AutomaticFareImage from "./AutomaticFareImage";
import { AUTOMATIC_FARE_PATH, automaticFareContent } from "../content/automatic-fare";

export default function CaseStudies() {
  const { language, isFa, direction } = useLanguage();
  const snapp = snappContent[language];
  const automaticFare = automaticFareContent[language];
  const navigate = useNavigate();

  return (
    <Surface dir={direction} className="w-full bg-background py-8 text-foreground md:py-14">
      <section id="case-studies" aria-labelledby="case-studies-title" className="mx-auto max-w-6xl scroll-mt-28 px-4">
        <Reveal>
          <h2 id="case-studies-title" className="mb-8 text-center text-2xl font-bold">
            {isFa ? "کیس‌استادی‌ها" : "Case studies"}
          </h2>
        </Reveal>

        <div className="case-studies-grid">
          {[
            { id: "snapp", label: snapp.brand, title: snapp.title, path: SNAPP_PATH, action: snapp.readCase, cover: <SnappImage asset="cover" thumbnail /> },
            { id: "automatic-fare", label: automaticFare.category, title: automaticFare.title, path: AUTOMATIC_FARE_PATH, action: automaticFare.readCase, cover: <AutomaticFareImage asset="cover" thumbnail /> },
          ].map((study) => (
            <Reveal key={study.id} className="h-full">
                <Card variant="transparent" className="case-study-card group h-full p-0">
                  <Card.Content className="absolute inset-0 p-0" aria-hidden="true">
                    {study.cover}
                  </Card.Content>
                  <div className="case-study-overlay" aria-hidden="true" />
                  <Card.Header className="relative z-10 flex-col items-start gap-1 p-5 text-start text-white">
                    <p className="text-xs leading-4 text-white/65">{study.label}</p>
                    <Card.Title className="text-lg font-semibold leading-7 text-white">{study.title}</Card.Title>
                  </Card.Header>
                  <Card.Footer className="relative z-10 mt-auto justify-end p-4">
                    <Button size="lg" variant="secondary" className="case-study-action"
                      onPress={() => navigate(`${study.path}${isFa ? "?lang=fa" : ""}`)}>
                      {study.action}
                      {isFa ? <ArrowCircleLeft size="22" color="currentColor" variant="Broken" />
                        : <ArrowCircleRight size="22" color="currentColor" variant="Broken" />}
                    </Button>
                  </Card.Footer>
                </Card>
            </Reveal>
          ))}
          <Reveal className="h-full">
            <Card
              variant="transparent"
              className="case-study-card group h-full p-0"
            >
              <Card.Content className="absolute inset-0 p-0">
                <img
                  src={qursatImage}
                  alt={isFa ? "کیس‌استادی Limevee" : "Limevee case study"}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </Card.Content>
              <div className="case-study-overlay" aria-hidden="true" />
              <Card.Header className="relative z-10 flex-col items-start gap-1 p-5 text-start text-white">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/65">
                  Limevee
                </p>
                <Card.Title className="text-lg font-semibold leading-7 text-white">
                  {isFa
                    ? "راه‌حل تماشای گروهی فیلم و سریال"
                    : "A better way to choose what to watch together"}
                </Card.Title>
              </Card.Header>
              <Card.Footer className="relative z-10 mt-auto justify-end p-4">
                <Button
                  size="lg"
                  variant="secondary"
                  className="case-study-action"
                  onPress={() => navigate("/limevee")}
                >
                  {isFa ? "مطالعه کیس‌استادی" : "Read case study"}
                  {isFa ? (
                    <ArrowCircleLeft size="22" color="currentColor" variant="Broken" />
                  ) : (
                    <ArrowCircleRight size="22" color="currentColor" variant="Broken" />
                  )}
                </Button>
              </Card.Footer>
            </Card>
          </Reveal>

          <Reveal delay={70} className="h-full">
            <Card
              variant="transparent"
              className="case-study-card group h-full p-0"
            >
              <Card.Content className="absolute inset-0 p-0">
                <img
                  src={Image}
                  alt={isFa ? "فرایند طراحی اپلیکیشن حسابو" : "Hesabo app design process"}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </Card.Content>
              <div className="case-study-overlay" aria-hidden="true" />
              <Card.Header className="relative z-10 flex-col items-start gap-1 p-5 text-start text-white">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/65">
                  Hesabo App
                </p>
                <Card.Title className="text-lg font-semibold leading-7 text-white">
                  {isFa ? "فرایند طراحی اپلیکیشن حسابو" : "Hesabo app design process"}
                </Card.Title>
              </Card.Header>
              <Card.Footer className="relative z-10 mt-auto justify-end p-4">
                <Button
                  size="lg"
                  variant="secondary"
                  className="case-study-action"
                  isDisabled
                >
                  {isFa ? "غیرقابل انتشار (NDA)" : "Not publishable (NDA)"}
                </Button>
              </Card.Footer>
            </Card>
          </Reveal>

          <Reveal delay={140} className="h-full">
            <Card
              variant="transparent"
              className="case-study-card group h-full p-0"
            >
              <Card.Content className="absolute inset-0 p-0">
                <img
                  src={panelImage}
                  alt={isFa ? "طراحی پنل‌های مدیریت حسابو" : "Hesabo admin panel design"}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </Card.Content>
              <div className="case-study-overlay" aria-hidden="true" />
              <Card.Header className="relative z-10 flex-col items-start gap-1 p-5 text-start text-white">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/65">
                  Hesabo Panel
                </p>
                <Card.Title className="text-lg font-semibold leading-7 text-white">
                  {isFa ? "طراحی پنل‌های مدیریت حسابو" : "Hesabo admin panel design"}
                </Card.Title>
              </Card.Header>
              <Card.Footer className="relative z-10 mt-auto justify-end p-4">
                <Button
                  size="lg"
                  variant="secondary"
                  className="case-study-action"
                  isDisabled
                >
                  {isFa ? "غیرقابل انتشار (NDA)" : "Not publishable (NDA)"}
                </Button>
              </Card.Footer>
            </Card>
          </Reveal>
        </div>

      </section>
    </Surface>
  );
}
