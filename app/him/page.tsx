import type { Metadata } from "next";
import FemboyGenerator from "./_generator/FemboyGenerator";

export const metadata: Metadata = {
  title: "Femboy · futagen",
};

export default function HimPage() {
  return <FemboyGenerator />;
}
