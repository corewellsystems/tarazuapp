import { logoBox, logoColors, markBox, markShapes, nameShapes } from "@/lib/logo-shapes";

/** The logo for pictures made by the server, where our CSS classes do not work. */
export function LogoPicture({ height, withName = false }: { height: number; withName?: boolean }) {
  const { ink, brass, tickBack, tickFold } = logoColors;
  const box = withName ? logoBox : markBox;
  const [, , boxWidth, boxHeight] = box.split(" ").map(Number);
  return (
    <svg width={Math.round((height * boxWidth!) / boxHeight!)} height={height} viewBox={box}>
      <path d={markShapes.stand + markShapes.beam} fill={ink} />
      <path d={markShapes.leftPan + markShapes.rightPan} fill={brass} />
      <path d={markShapes.tickBack} fill={tickBack} />
      <path d={markShapes.tickFold} fill={tickFold} />
      <path d={markShapes.tick} fill={brass} />
      {withName && <path d={nameShapes.tarazu} fill={ink} />}
      {withName && <path d={nameShapes.app} fill={brass} />}
    </svg>
  );
}
