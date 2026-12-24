// Preserve board order by the first station of each row. An unmatched
// single can share its row with a later single across intervening pairs.
export function photoRows<S, P extends { station: S }>(
  stations: S[],
  pins: P[],
  rank: (pin: P) => number,
) {
  const rows: P[][] = [];
  let single: P[] | undefined;
  for (const station of stations) {
    const group = pins.filter((p) => p.station === station);
    // A conflicting offline upload must remain available to discard even
    // when both players already have a server photo.
    const first = group.find((p) => rank(p) === 0);
    const second = group.find((p) => rank(p) === 1);
    if (first && second) rows.push([first, second]);
    for (const pin of group) {
      if (first && second && (pin === first || pin === second)) continue;
      if (single) {
        single.push(pin);
        single = undefined;
      } else {
        single = [pin];
        rows.push(single);
      }
    }
  }
  return rows;
}
