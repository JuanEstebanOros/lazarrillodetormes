import type { Metadata } from "next";
import PsicologiaPortal from "@/components/portal/PsicologiaPortal";

export const metadata: Metadata = {
  title: "Portal de psicología",
  robots: { index: false },
};

export default function PsicologiaPage() {
  return <PsicologiaPortal />;
}
