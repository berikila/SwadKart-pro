import axios from "axios";

// W3W API configuration - free tier uses Nominatim for geocoding
const W3W_API_KEY = process.env.W3W_API_KEY || "";

/**
 * Reverse geocode: lat/lng -> location info.
 * Always uses OpenStreetMap Nominatim (free, no API key needed).
 */
async function reverse(lat, lng) {
  try {
    const res = await axios.get(
        "https://nominatim.openstreetmap.org/reverse",
        {
        params: {
          lat: parseFloat(lat),
          lon: parseFloat(lng),
          format: "json",
          addressdetails: 1,
          },
        headers: { "User-Agent": "SwadKart Ethiopia/1.0" },
        }
      );

    const data = res.data;
    const addr = data.address || {};

    return {
      threeWords: "", // OSM doesn't provide 3-word addresses
      address: data.display_name || "",
      neighborhood: addr.neighbourhood || addr.suburb || "",
      town: addr.town || addr.city || addr.village || "",
      city: addr.city || addr.town || "",
      state: addr.state || "Addis Ababa",
      postcode: addr.postcode || "",
      country: data.address?.country || "Ethiopia",
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      displayName: data.display_name || "",
      };
    } catch (err) {
    console.error("[Service] OSM reverse geocode failed:", err.message);
    return null;
    }
}

/**
 * Forward geocode: text search -> location suggestions.
 * Uses OpenStreetMap Nominatim for all searches.
 */
async function search(query) {
  try {
    const res = await axios.get(
        "https://nominatim.openstreetmap.org/search",
        {
        params: {
          q: `${query}, Addis Ababa, Ethiopia`,
          format: "json",
          limit: 5,
          countrycodes: "et",
          },
        headers: { "User-Agent": "SwadKart Ethiopia/1.0" },
        }
      );

    return res.data.map((place) => ({
      id: place.place_id,
      label: place.display_name,
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lng),
      threeWords: "", // W3W word only available via paid API
      address: place.address?.road || "",
      city: place.address?.city || place.address?.town || "Addis Ababa",
      }));
    } catch (err) {
    console.error("[Service] OSM forward search failed:", err.message);
    return [];
    }
}

export default { reverse, search };
