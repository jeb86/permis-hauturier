export function navigationMinutes(distanceNm: number, speedKnots: number): number {
  if (!Number.isFinite(distanceNm) || distanceNm < 0 || !Number.isFinite(speedKnots) || speedKnots <= 0) throw new RangeError("Distance positive et vitesse strictement positive requises.");
  return distanceNm / speedKnots * 60;
}
export function normalizeHeading(degrees: number): number {
  if (!Number.isFinite(degrees)) throw new RangeError("Route invalide.");
  return ((degrees % 360) + 360) % 360;
}
