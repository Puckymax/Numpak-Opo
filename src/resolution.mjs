// The camera follows the visible viewport. Only the WebGL drawing buffer is fixed.
export function renderSize(width, height, dpr, pixels, mode) {
  const long = mode === '1080p' ? 1920 : mode === '720p' ? 1280 : 0
  if (long) {
    const short = (long * 9) / 16
    return width >= height ? [long, short] : [short, long]
  }
  const scale = Math.min(dpr, 1.6, Math.sqrt(pixels / (width * height)))
  return [Math.max(1, Math.floor(width * scale)), Math.max(1, Math.floor(height * scale))]
}
