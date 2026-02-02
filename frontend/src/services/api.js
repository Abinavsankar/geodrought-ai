import axios from "axios";

const API_BASE = "http://localhost:5000";

// Basic API client with timeouts and friendly errors
const client = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { "Content-Type": "application/json" }
});

export async function predictByLocation({ lng, lat, place_name }) {
  // Expected backend route:
  // POST /predict/location
  // body: { lng, lat, place_name }
  const res = await client.post("/predict/location", { lng, lat, place_name });
  return res.data;
}

export async function predictByImage(file) {
  // Expected backend route:
  // POST /predict/image
  // multipart form-data: image=<file>
  const form = new FormData();
  form.append("image", file);

  const res = await axios.post(`${API_BASE}/predict/image`, form, {
    timeout: 30000,
    headers: { "Content-Type": "multipart/form-data" }
  });
  return res.data;
}
