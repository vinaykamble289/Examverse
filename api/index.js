// This file is deprecated - use api/serverless.js instead
export default function handler(req, res) {
  res.status(404).json({ message: "Use /api/serverless endpoint" });
}
