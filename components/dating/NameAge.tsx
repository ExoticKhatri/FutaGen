/** Her name with her age after it, standing on the same line. Set the name's size on the parent; the age follows it. */
export default function NameAge({ name, age }: { name: string; age: number }) {
  return (
    <span className="flex min-w-0 items-baseline gap-[0.3em] leading-tight tracking-tight">
      <span className="truncate font-bold">{name}</span>
      <span className="shrink-0 text-[0.7em] font-normal tabular-nums opacity-65">{age}</span>
    </span>
  );
}
