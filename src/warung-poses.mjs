// Local X forward, Z to the right. Hold the opposite hand steady as the
// customer takes a sip. The object and the wrist always use the same anchor.
export function counterPose(job, side, time, id) {
  const phase = time * (1.36 + (id % 4) * 0.086) + id * 2.17
  const lift = (0.5 + 0.5 * Math.sin(phase)) ** 2
  if (job === 'stir' || job === 'pack') {
    if (side < 0) return [0.39, 0.252, -0.07, 'bowl']
    if (job === 'stir')
      return [
        0.395 + 0.047 * Math.sin(phase * 2),
        0.4 + 0.027 * lift,
        0.053 + 0.04 * Math.cos(phase * 2),
        'spoon',
      ]
    return [0.33 + 0.15 * lift, 0.37 - 0.102 * lift, 0.034 + 0.13 * lift, 'parcel']
  }
  if (side < 0) return [0.09, -0.018, -0.29, job === 'order' ? 'bag' : null]
  if (job === 'sip') return [0.336 - 0.067 * lift, 0.288 + 0.262 * lift, 0.136 - 0.114 * lift, 'glass']
  if (job === 'taste') return [0.34 - 0.094 * lift, 0.297 + 0.228 * lift, 0.18 - 0.139 * lift, 'skewer']
  if (job === 'order') return [0.31 + 0.176 * lift, 0.22 + 0.158 * lift, 0.19 - 0.126 * lift, null]
  return [0.3, 0.318 + 0.014 * lift, 0.086, 'screen']
}
