import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { ServicesHero } from "@/components/services/ServicesHero";
import { ServiceNav } from "@/components/services/ServiceNav";
import {
  AdvertisingSection,
  DigitalSection,
  RelationsSection,
  StrategySection,
} from "@/components/services/ServiceSections";
import { Connected } from "@/components/services/Connected";
import { ServicesCta } from "@/components/services/ServicesCta";

export const metadata: Metadata = {
  title: "Services | Biamont",
  description:
    "Marketing strategy, digital marketing, advertising and media, and public relations from Biamont, a marketing management and communications company in Dubai.",
};

export default function ServicesPage() {
  return (
    <PageShell>
      <ServicesHero />
      <div data-service-range className="relative">
        <ServiceNav />
        <StrategySection />
        <DigitalSection />
        <AdvertisingSection />
        <RelationsSection />
      </div>
      <Connected />
      <ServicesCta />
    </PageShell>
  );
}
