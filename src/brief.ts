// Turn between stalls by the shortest arc. At the stop, local +X faces
// the camera so every painted name reads left to right on the road.
export function pitView(progress: number, stops: number[], views: number[]) {
  const next = stops.findIndex(stop => stop > progress);
  if (next < 0) return views[views.length - 1];
  if (!next) return views[0];
  const from = views[next - 1];
  const delta = views[next] - from;
  const t = (progress - stops[next - 1]) / (stops[next] - stops[next - 1]);
  return from + Math.atan2(Math.sin(delta), Math.cos(delta)) * t;
}
