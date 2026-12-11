import type { SVGProps } from "react";

export function GovGuideLogo({
  className = "h-6 w-6",
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <circle
        cx="50"
        cy="50"
        r="42"
        stroke="currentColor"
        strokeWidth="9"
      />
      <path
        d="M 50 8 A 21 21 0 0 1 50 50 A 21 21 0 0 0 50 92"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="50" cy="29" r="5.5" fill="currentColor" />
      <circle cx="50" cy="71" r="5.5" fill="currentColor" />
    </svg>
  );
}
