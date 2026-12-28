import Link from "next/link";
import { ArrowUpRight, Heart } from "lucide-react";
import { CAPS_LABEL } from "@/utils/labels";

/** In the order they are used: first who you are, then who you meet. */
const GENERATORS = [
  { href: "/him", name: "Femboy", role: "Who you are" },
  { href: "/her", name: "Futa", role: "Who you meet" },
] as const;

/** The start page: the way into both generators and the dating page. */
export default function HomePage() {
  return (
    <main className="flex min-h-dvh flex-col gap-4 bg-background p-4 md:h-dvh xl:p-6">
      <h1 className="sr-only">futagen</h1>
      <nav aria-label="Generators" className="flex flex-1 flex-col gap-4 md:flex-row">
        {GENERATORS.map(({ href, name, role }) => (
          <Link
            key={href}
            href={href}
            className="group flex min-h-48 flex-1 flex-col justify-between rounded-2xl border border-border bg-surface p-6 outline-none transition-colors hover:border-accent/30 hover:bg-accent/5 focus-visible:ring-2 focus-visible:ring-accent/40 xl:p-8"
          >
            <span className="flex items-center justify-between text-muted transition-colors group-hover:text-accent">
              <span className={CAPS_LABEL}>{role}</span>
              <ArrowUpRight size={18} />
            </span>
            <span className="text-6xl font-bold tracking-tighter text-foreground/90 transition-colors group-hover:text-accent lg:text-8xl">{name}</span>
          </Link>
        ))}
      </nav>
      <Link
        href="/discover"
        className={`${CAPS_LABEL} flex items-center justify-center gap-2 rounded-2xl border border-border py-5 text-muted outline-none transition-colors hover:border-accent/30 hover:bg-accent/5 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent/40`}
      >
        <Heart size={14} /> Discover
      </Link>
    </main>
  );
}
