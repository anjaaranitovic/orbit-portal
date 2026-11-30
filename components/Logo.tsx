import Link from "next/link";

export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2">
      <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
        <circle cx="14" cy="14" r="5" fill="#C2410C" />
        <ellipse cx="14" cy="14" rx="12" ry="6" fill="none" stroke="#1C1917" strokeWidth="2" transform="rotate(-25 14 14)" />
      </svg>
      <span className="text-lg font-extrabold tracking-tight">Orbit</span>
    </Link>
  );
}
