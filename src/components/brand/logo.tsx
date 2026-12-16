import { cn } from "../ui/utils";

// The ComproParaTi logo, white mark on the green tile (DESIGN.md, Logo), drawn
// from design/brand/logo-inverse.svg. It is decorative: a heading next to it
// always names the product. The rounded corners keep the Level 1 shadow on
// the tile's shape.
export function Logo({
  size,
  className,
}: {
  /** Width and height in pixels. */
  size: number;
  className?: string;
}) {
  return (
    <svg
      data-slot="logo"
      aria-hidden
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={cn("shadow-card shrink-0 rounded-[20%]", className)}
    >
      <rect width="200" height="200" rx="40" fill="#0d5f4d" />
      <path
        d="M138 66c-10-10-23.5-16-38-16-29.8 0-54 24.2-54 54s24.2 54 54 54c14.5 0 28-6 38-16"
        fill="none"
        stroke="#ffffff"
        strokeWidth="20"
        strokeLinecap="round"
      />
      <circle cx="104" cy="104" r="16" fill="#ffffff" />
      <circle cx="144" cy="104" r="10" fill="#34d399" />
    </svg>
  );
}
