import { trailGear, trailRevs } from "./sfx.mjs";

export function trailDrive(speed) {
  const gear = trailGear(speed);
  const torque = 0.86 + 0.14 * Math.sin(trailRevs(speed) * Math.PI * 0.74);
  return torque * [1, 1, 0.89, 0.76, 0.61, 0.45, 0.34][gear];
}

// Damped load transfer, metres of fork dive relative to static sag.
export function suspension() {
  let dive = 0,
    rate = 0;
  return (dt, acceleration) => {
    const target = Math.min(0.078, Math.max(-0.038, -acceleration * 0.005));
    while (dt > 0) {
      const h = Math.min(dt, 1 / 120);
      rate += ((target - dive) * 288 - rate * 23) * h;
      dive += rate * h;
      dt -= h;
    }
    return dive;
  };
}
