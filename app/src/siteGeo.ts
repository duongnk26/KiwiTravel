import type { VisionSiteId } from "../../shared/vision";

export type SiteGeofence = {
  siteId: VisionSiteId;
  name: string;
  lat: number;
  lng: number;
  radiusMeters: number;
};

// Ordered from smallest radius to largest so adjacent sites (e.g. Bảo tàng Cổ vật near Đại Nội) match accurately.
export const HUE_SITE_GEOFENCES: SiteGeofence[] = [
  {
    siteId: "bao-tang-co-vat",
    name: "Bảo tàng Cổ vật Cung đình Huế",
    lat: 16.473,
    lng: 107.5844,
    radiusMeters: 140,
  },
  {
    siteId: "an-dinh",
    name: "Cung An Định",
    lat: 16.4539,
    lng: 107.5966,
    radiusMeters: 180,
  },
  {
    siteId: "quoc-hoc",
    name: "Trường Quốc Học Huế",
    lat: 16.4606,
    lng: 107.5858,
    radiusMeters: 200,
  },
  {
    siteId: "thien-mu",
    name: "Chùa Thiên Mụ",
    lat: 16.4532,
    lng: 107.5449,
    radiusMeters: 260,
  },
  {
    siteId: "khai-dinh",
    name: "Lăng Khải Định",
    lat: 16.3991,
    lng: 107.5903,
    radiusMeters: 320,
  },
  {
    siteId: "tu-duc",
    name: "Lăng Tự Đức",
    lat: 16.4332,
    lng: 107.5656,
    radiusMeters: 450,
  },
  {
    siteId: "minh-mang",
    name: "Lăng Minh Mạng",
    lat: 16.3881,
    lng: 107.5712,
    radiusMeters: 550,
  },
  {
    siteId: "dai-noi",
    name: "Đại Nội Huế",
    lat: 16.4698,
    lng: 107.5784,
    radiusMeters: 650,
  },
];

export const VISION_SITE_OPTIONS: Array<{ id: VisionSiteId; name: string }> = [
  { id: "dai-noi", name: "Đại Nội Huế" },
  { id: "minh-mang", name: "Lăng Minh Mạng" },
  { id: "tu-duc", name: "Lăng Tự Đức" },
  { id: "khai-dinh", name: "Lăng Khải Định" },
  { id: "thien-mu", name: "Chùa Thiên Mụ" },
  { id: "an-dinh", name: "Cung An Định" },
  { id: "quoc-hoc", name: "Trường Quốc Học Huế" },
  { id: "bao-tang-co-vat", name: "Bảo tàng Cổ vật Cung đình Huế" },
  { id: "architecture", name: "Kiến trúc & Mỹ thuật" },
  { id: "cuisine", name: "Bản đồ Ẩm thực" },
  { id: "lifestyle", name: "Nhịp sống & Văn hóa" },
  { id: "common", name: "Kiến thức nền Cố đô Huế" },
];

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export type GpsSiteMatch = {
  siteId: VisionSiteId;
  name: string;
  distanceMeters: number;
};

export function matchSiteByCoords(
  lat: number,
  lng: number,
): GpsSiteMatch | null {
  for (const fence of HUE_SITE_GEOFENCES) {
    const dist = Math.round(haversineMeters(lat, lng, fence.lat, fence.lng));
    if (dist <= fence.radiusMeters) {
      return { siteId: fence.siteId, name: fence.name, distanceMeters: dist };
    }
  }
  return null;
}

export function detectSiteFromGps(
  timeoutMs = 4000,
): Promise<
  | { status: "matched"; match: GpsSiteMatch }
  | { status: "outside" }
  | { status: "unavailable" }
> {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    return Promise.resolve({ status: "unavailable" });
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const match = matchSiteByCoords(
          pos.coords.latitude,
          pos.coords.longitude,
        );
        resolve(match ? { status: "matched", match } : { status: "outside" });
      },
      () => resolve({ status: "unavailable" }),
      {
        enableHighAccuracy: false,
        maximumAge: 60000,
        timeout: timeoutMs,
      },
    );
  });
}
