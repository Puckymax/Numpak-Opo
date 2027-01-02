// +z faces out from each landmark, +x is right when facing its front.
export function place(id, name, x, z, angle, arrival, label) {
  const a = Math.cos(angle),
    b = Math.sin(angle)
  return {
    id,
    name,
    z,
    arrival,
    label,
    axis: [a, b],
    at: (u, v) => [x + a * u - b * v, z + b * u + a * v],
    local: (u, v) => [a * (u - x) + b * (v - z), a * (v - z) - b * (u - x)],
  }
}
