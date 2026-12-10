import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutCta, BasedInDubai, Perspective, WhoWeAre } from "@/components/about/AboutSections";
import { Principles } from "@/components/about/Principles";

export const metadata: Metadata = {
  title: "About | Biamont",
  description:
    "Biamont is a Dubai-based marketing management and communications company bringing strategy, digital marketing, advertising and public relations together.",
};

export default function AboutPage() {
  return (
    <PageShell>
      <AboutHero />
      <WhoWeAre />
      <Perspective />
      <Principles />
      <BasedInDubai />
      <AboutCta />
    </PageShell>
  );
}
