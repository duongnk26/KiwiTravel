export function routeMap(
  site: { id?: string; name: string; items: { id: string; title: string; order?: number }[] },
  markers: { kind: string; status: string; next: boolean }[],
): string;
