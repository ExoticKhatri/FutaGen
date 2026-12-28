import type { ReactNode } from "react";

interface TwoUpProps {
  children: ReactNode;
}

/** Two blocks side by side once there is room for both; stacked otherwise. */
export default function TwoUp({ children }: TwoUpProps) {
  return (
    // The width is measured on the outer box: a container can't respond to its own size.
    <div className="@container">
      <div className="grid gap-4 @lg:grid-cols-2">{children}</div>
    </div>
  );
}
