/** Full lockup for light backgrounds. The SVG is outlined, so it needs no font. */
export function Logo({ light = false, height = 29 }: { light?: boolean; height?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing to optimise
    <img
      src={light ? "/site/logo-light.svg" : "/site/logo.svg"}
      alt="NeuroMedica"
      width={Math.round(height * 5.984)}
      height={height}
    />
  );
}
