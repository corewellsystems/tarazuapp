const armLength = 187.5;
const steepest = 11; // degrees

/** How the logo's scale stands for a bill: level only when it is fully paid. */
export function scaleTilt(total: number, paid: number) {
  const unpaid = total === 0 ? 0 : (total - Math.min(paid, total)) / total;
  const angle = -steepest * unpaid;
  const radians = (angle * Math.PI) / 180;
  return { isPaid: total > 0 && unpaid === 0, angle, inward: armLength * (1 - Math.cos(radians)), drop: armLength * Math.sin(radians) };
}

/** Where the beam turns, in the logo's own measures. */
export const pivot = { x: 750, y: 735 };
