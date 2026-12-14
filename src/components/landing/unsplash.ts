// Room photos come from Unsplash (free to use under the Unsplash License: https://unsplash.com/license).
// They load from Unsplash's image CDN in the visitor's browser. For production, download the ones
// you keep into /public/images and use local paths instead.

export function unsplash(imageId: string, width = 900) {
  return `https://images.unsplash.com/${imageId}?w=${width}&q=80&fit=crop&auto=format`;
}
