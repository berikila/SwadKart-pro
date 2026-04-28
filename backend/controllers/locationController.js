import w3wService from "../services/w3wService.js";

export const reverseGeocode = async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ success: false, error: "Lat and lng query params are required" });
  }

  const result = await w3wService.reverse(parseFloat(lat), parseFloat(lng));

  if (!result) {
    return res.status(502).json({ success: false, error: "Geocoding service unavailable or lat/lng not found in W3W grid" });
  }

  res.json({ success: true, data: result });
};

export const forwardGeocode = async (req, res) => {
  const { q } = req.query;

  if (!q || q.trim().length < 2) {
    return res.status(400).json({ success: false, error: "Search query 'q' is required (min 2 characters)" });
  }

  const results = await w3wService.search(q.trim());
  res.json({ success: true, data: results });
};
