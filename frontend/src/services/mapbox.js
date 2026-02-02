const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

export function getMapboxToken() {
  if (!TOKEN) {
    // This helps users immediately
    console.warn("Missing VITE_MAPBOX_TOKEN in frontend/.env");
  }
  return TOKEN;
}

// Simple, clean geocoding wrapper
export async function geocodePlaces(query, { limit = 6, country = "" } = {}) {
  const token = getMapboxToken();
  if (!token) return [];

  const q = encodeURIComponent(query.trim());
  if (!q) return [];

  const countryParam = country ? `&country=${encodeURIComponent(country)}` : "";
  const url =
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${q}.json` +
    `?access_token=${token}&autocomplete=true&types=place,locality,region,country` +
    `&limit=${limit}${countryParam}`;

  const res = await fetch(url);
  if (!res.ok) {
    console.warn("Mapbox geocode error:", res.status);
    return [];
  }

  const data = await res.json();
  const features = Array.isArray(data.features) ? data.features : [];

  // Normalize for our UI
  return features.map((f) => ({
    id: f.id,
    place_name: f.place_name,
    text: f.text,
    center: f.center, // [lng, lat]
    bbox: f.bbox
  }));
}
