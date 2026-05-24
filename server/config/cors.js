/** Comma-separated CLIENT_URL values, e.g. https://app.vercel.app,http://localhost:5173 */
export function getAllowedOrigins() {
  const raw = process.env.CLIENT_URL || 'http://localhost:5173';
  return raw.split(',').map((s) => s.trim()).filter(Boolean);
}
