import type { DistrictStreetView } from '../types/district'

export function getStreetViewUrl(sv: DistrictStreetView): string {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  if (!key) return ''
  const params = new URLSearchParams({
    size: '800x450',
    location: `${sv.lat},${sv.lng}`,
    heading: String(sv.heading ?? 90),
    pitch: String(sv.pitch ?? 0),
    fov: String(sv.fov ?? 90),
    key,
  })
  return `https://maps.googleapis.com/maps/api/streetview?${params}`
}
