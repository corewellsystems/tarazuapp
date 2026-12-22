import type { Paisa } from "@/shared/money";

const armLength = 84;
const steepest = 11; // degrees
const pivot = { x: 120, y: 26 };
const move = "transition-transform duration-300 ease-out motion-reduce:transition-none";

type BalanceBeamProps = {
  total: Paisa;
  paid: Paisa;
  /** "ink" is all black, for a brass background. */
  look?: "normal" | "ink";
  className?: string;
};

/**
 * Tarazu's scale: the bill on one side, the money paid on the other. It sits
 * level only when the bill is fully paid. The words beside it say the same.
 */
export function BalanceBeam({ total, paid, look = "normal", className = "" }: BalanceBeamProps) {
  const unpaid = total === 0 ? 0 : (total - Math.min(paid, total)) / total;
  const angle = -steepest * unpaid;
  const radians = (angle * Math.PI) / 180;
  const reach = { x: armLength * Math.cos(radians), y: armLength * Math.sin(radians) };
  const bowl = look === "ink" ? "fill-ink" : "fill-brass";

  return (
    <svg viewBox="0 0 240 132" aria-hidden className={`rtl:-scale-x-100 ${className}`}>
      <g className="fill-ink">
        <rect x={pivot.x - 3} y={pivot.y} width="6" height="96" />
        <rect x={pivot.x - 34} y="122" width="68" height="6" rx="3" />
        <g className={move} style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${pivot.x}px ${pivot.y}px` }}>
          <rect x={pivot.x - armLength - 4} y={pivot.y - 3.5} width={armLength * 2 + 8} height="7" rx="3.5" />
        </g>
        <circle cx={pivot.x} cy={pivot.y} r="8" />
      </g>
      <Pan bowl={bowl} x={pivot.x - reach.x} y={pivot.y - reach.y} />
      <Pan bowl={bowl} x={pivot.x + reach.x} y={pivot.y + reach.y} />
    </svg>
  );
}

function Pan({ x, y, bowl }: { x: number; y: number; bowl: string }) {
  return (
    <g className={move} style={{ transform: `translate(${x}px, ${y}px)` }}>
      <path d="M-24 46 0 0 24 46" className="fill-none stroke-ink" strokeWidth="2" />
      <path d="M-30 46h60a30 18 0 0 1-60 0Z" className={bowl} />
    </g>
  );
}
