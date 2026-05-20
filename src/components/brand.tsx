// setlist brand mark: 7 vertical bars, middle bar Spotlight Orange.
// Use <SetlistIcon /> as the app icon; pair with the "setlist" wordmark in <Logo />.

type Props = {
  size?: number;
  /** white bars on black squircle (default) or black bars on white */
  variant?: "dark" | "light";
};

export function SetlistIcon({ size = 32, variant = "dark" }: Props) {
  const heights = [0.08, 0.25, 0.4, 0.6, 0.4, 0.25, 0.08];
  const isDark = variant === "dark";
  return (
    <div
      style={{
        width: size,
        height: size,
        background: isDark ? "#0F0F0F" : "#FFFFFF",
        borderRadius: size * 0.22,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: size * 0.06,
        padding: size * 0.22,
      }}
      aria-hidden
    >
      {heights.map((h, i) => (
        <div
          key={i}
          style={{
            width: size * 0.06,
            height: size * h,
            borderRadius: 1,
            background: i === 3 ? "#FF4D2E" : isDark ? "#FFFFFF" : "#0F0F0F",
          }}
        />
      ))}
    </div>
  );
}

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <SetlistIcon size={size} />
      <span
        className="font-medium tracking-tight text-foreground"
        style={{ fontSize: size * 0.72, letterSpacing: "-0.02em" }}
      >
        setlist
      </span>
    </div>
  );
}
