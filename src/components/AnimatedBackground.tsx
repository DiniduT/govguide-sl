export function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#FAF9F6] dark:bg-[#090D16]"
    >
      {/* Subtle architectural dot lattice */}
      <div className="bg-dot-grid absolute inset-0 opacity-45 dark:opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_50%,transparent_100%)]" />

      {/* Light Mode: Ceylon Saffron, Civic Rose & Warm Sky Ambient Orbs */}
      <div className="dark:hidden">
        <div className="animate-orb-a absolute -left-24 -top-20 h-[26rem] w-[26rem] rounded-full bg-amber-300/40 blur-3xl sm:h-[36rem] sm:w-[36rem]" />

        <div className="animate-orb-b absolute -right-24 top-1/5 h-[25rem] w-[25rem] rounded-full bg-rose-300/35 blur-3xl sm:h-[34rem] sm:w-[34rem]" />

        <div className="animate-orb-c absolute -bottom-24 left-1/4 h-[24rem] w-[24rem] rounded-full bg-sky-200/35 blur-3xl sm:h-[32rem] sm:w-[32rem]" />
      </div>

      {/* Dark Mode: Luminous Deep Crimson, Warm Gold & Royal Indigo Radial Glows */}
      <div className="hidden dark:block">
        <div className="animate-orb-a absolute -left-24 -top-20 h-[28rem] w-[28rem] rounded-full bg-[#8D153A]/35 blur-3xl sm:h-[38rem] sm:w-[38rem]" />

        <div className="animate-orb-b absolute -right-24 top-1/5 h-[26rem] w-[26rem] rounded-full bg-amber-500/25 blur-3xl sm:h-[36rem] sm:w-[36rem]" />

        <div className="animate-orb-c absolute -bottom-24 left-1/4 h-[25rem] w-[25rem] rounded-full bg-indigo-500/25 blur-3xl sm:h-[34rem] sm:w-[34rem]" />
      </div>

      {/* Sri Lankan Lotus (Nelum) Watermark Mandala - Top Right */}
      <svg
        viewBox="0 0 240 240"
        className="animate-lotus-breath absolute -right-16 -top-12 h-72 w-72 text-[#8D153A] sm:h-96 sm:w-96"
        fill="none"
      >
        <g stroke="currentColor" strokeWidth="1.1">
          <circle cx="120" cy="120" r="106" strokeDasharray="5 7" />
          <circle cx="120" cy="120" r="82" strokeDasharray="2 5" />
          {Array.from({ length: 12 }).map((_, i) => (
            <path
              key={i}
              d="M120 34 C136 62, 136 92, 120 116 C104 92, 104 62, 120 34 Z"
              transform={`rotate(${i * 30} 120 120)`}
            />
          ))}
          <circle cx="120" cy="120" r="16" />
        </g>
      </svg>

      {/* Kandyan Geometric Compass Ring - Bottom Left */}
      <svg
        viewBox="0 0 220 220"
        className="animate-spin-very-slow absolute -bottom-24 -left-24 h-72 w-72 text-[#00534E]/[0.085] sm:h-96 sm:w-96"
        style={{ animationDirection: "reverse" }}
        fill="none"
      >
        <circle
          cx="110"
          cy="110"
          r="98"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="6 10"
        />
        <circle cx="110" cy="110" r="72" stroke="currentColor" strokeWidth="1" />
        <polygon
          points="110,18 130,90 202,110 130,130 110,202 90,130 18,110 90,90"
          stroke="currentColor"
          strokeWidth="1"
        />
        <rect
          x="56"
          y="56"
          width="108"
          height="108"
          rx="18"
          stroke="currentColor"
          strokeWidth="0.9"
          transform="rotate(45 110 110)"
        />
      </svg>

      {/* Gentle Floating Golden Motes */}
      <span
        className="animate-mote absolute left-[14%] top-[24%] h-2.5 w-2.5 rounded-full bg-[#FFBE29]/60 blur-[0.5px]"
        style={{ animationDelay: "0s" }}
      />
      <span
        className="animate-mote absolute left-[78%] top-[18%] h-2 w-2 rounded-full bg-[#EB7400]/55 blur-[0.5px]"
        style={{ animationDelay: "1.8s" }}
      />
      <span
        className="animate-mote absolute left-[62%] top-[72%] h-3 w-3 rounded-full bg-emerald-500/45 blur-[0.5px]"
        style={{ animationDelay: "3.1s" }}
      />
      <span
        className="animate-mote absolute left-[28%] top-[78%] h-2 w-2 rounded-full bg-[#8D153A]/45 blur-[0.5px]"
        style={{ animationDelay: "4.2s" }}
      />
    </div>
  );
}
