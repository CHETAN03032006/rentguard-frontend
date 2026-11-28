"use client";

/**
 * GridFloor — a perspective "desk grid" receding into the black, plus aurora
 * glows and a vignette. Pure CSS/SVG, zero JS cost.
 */
export default function GridFloor() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* aurora glows */}
      <div
        className="absolute -left-[18%] top-[-12%] h-[52vw] w-[52vw] rounded-full opacity-[0.20] blur-[110px]"
        style={{
          background:
            "radial-gradient(circle at 40% 40%, rgba(94,234,212,0.55), rgba(94,234,212,0) 62%)",
        }}
      />
      <div
        className="absolute -right-[14%] top-[8%] h-[46vw] w-[46vw] rounded-full opacity-[0.17] blur-[120px]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(129,140,248,0.6), rgba(129,140,248,0) 64%)",
        }}
      />
      <div
        className="absolute bottom-[-22%] left-[34%] h-[42vw] w-[42vw] rounded-full opacity-[0.10] blur-[130px]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(244,114,182,0.55), rgba(244,114,182,0) 66%)",
        }}
      />

      {/* perspective grid */}
      <div className="absolute inset-x-0 bottom-0 h-[58vh] [perspective:600px]">
        <div
          className="grid-floor absolute inset-0 origin-bottom [transform:rotateX(72deg)_scale(2.4)]"
          style={{
            maskImage:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 40%, transparent 78%)",
            WebkitMaskImage:
              "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 40%, transparent 78%)",
          }}
        />
      </div>

      {/* faint ceiling grid */}
      <div className="absolute inset-x-0 top-0 h-[38vh] [perspective:700px]">
        <div
          className="grid-floor absolute inset-0 origin-top [transform:rotateX(-74deg)_scale(2.2)] opacity-40"
          style={{
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, transparent 70%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* vignette + top sheen */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 0%, rgba(255,255,255,0.055), transparent 55%), radial-gradient(100% 100% at 50% 50%, transparent 40%, rgba(0,0,0,0.72) 100%)",
        }}
      />
    </div>
  );
}
