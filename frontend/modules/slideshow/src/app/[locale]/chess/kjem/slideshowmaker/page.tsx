"use client";

import PageLayout from "@/components/core/layout/PageLayout";
import SlideshowMaker from "@/components/chess/slideshow/SlideshowMaker";
import { useTranslations } from "next-intl";

export default function SlideshowMakerPage() {
  const t = useTranslations("ChessFreizeit.items.slideshowmaker");

  return (
    <PageLayout title={t("title")} subtitle={t("subtitle")}>
      <SlideshowMaker />
    </PageLayout>
  );
}