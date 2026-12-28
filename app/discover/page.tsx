import type { Metadata } from "next";
import DiscoverView from "@/components/dating/DiscoverView";

export const metadata: Metadata = {
  title: "Discover · futagen",
  description: "Swipe through the demons",
};

export default function DiscoverPage() {
  return <DiscoverView />;
}
