import { markBox, markShapes } from "@/lib/logo-shapes";
import type { Paisa } from "@/shared/money";
import { Tick } from "./logo";

const armLength = 187.5;
const steepest = 11; // degrees
const pivot = "750px 735px";
const move = "transition-transform duration-300 ease-out motion-reduce:transition-none";

type BalanceBeamProps = {
  total: Paisa;
  paid: Paisa;
  /** "ink" is all black, for a brass background. */
  look?: "normal" | "ink";
  /** Swings once before it settles, like the moving logo. */
  swings?: boolean;
  className?: string;
};

/**
 * The logo's scale, at work: the bill on one side, the money paid on the other.
 * It sits level, and gets its tick, only when the bill is fully paid. The words
 * beside it say the same.
 */
export function BalanceBeam({ total, paid, look = "normal", swings = false, className = "" }: BalanceBeamProps) {
  const unpaid = total === 0 ? 0 : (total - Math.min(paid, total)) / total;
  const isPaid = total > 0 && unpaid === 0;
  const angle = -steepest * unpaid;
  const radians = (angle * Math.PI) / 180;
  const inward = armLength * (1 - Math.cos(radians));
  const drop = armLength * Math.sin(radians);

  const pan = look === "ink" ? "fill-ink" : "fill-brass";
  /** The parts that the tick cuts through stay whole until it comes. */
  const whole = isPaid ? "animate-make-room opacity-0" : "";

  return (
    <svg viewBox={markBox} aria-hidden className={`${swings ? "[--tick-delay:1.3s]" : ""} ${className}`}>
      <path d={markShapes.stand} className="fill-ink" />
      <path d={markShapes.post} className={`fill-ink ${whole}`} />
      <g className={move} style={{ transform: `rotate(${angle}deg)`, transformOrigin: pivot }}>
        <path d={markShapes.beam} className={`fill-ink ${swings ? "animate-swing" : ""}`} style={{ transformOrigin: pivot }} />
      </g>
      <g className={move} style={{ transform: `translate(${inward}px, ${-drop}px)` }}>
        <g className={swings ? "animate-swing-left" : ""}>
          <path d={markShapes.leftPan} className={pan} />
          <path d={markShapes.rightPan} transform="translate(-375 0)" className={`${pan} ${whole}`} />
        </g>
      </g>
      <g className={move} style={{ transform: `translate(${-inward}px, ${drop}px)` }}>
        <path d={markShapes.rightPan} className={`${pan} ${swings ? "animate-swing-right" : ""}`} />
      </g>
      {isPaid && (
        <g className={`animate-draw-tick ${look === "ink" ? "[&_path]:fill-white" : ""}`}>
          <Tick />
        </g>
      )}
    </svg>
  );
}
