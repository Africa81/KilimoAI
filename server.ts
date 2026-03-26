import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes could go here
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "KilimoAI Backend is running" });
  });

  app.get("/api/weather", (req, res) => {
    const regions = [
      { name: "Central Kenya", temp: 24, condition: "Partly Cloudy", rainChance: "20%", swahiliCondition: "Mawingu Kiasi" },
      { name: "Lake Victoria Basin", temp: 28, condition: "Sunny", rainChance: "5%", swahiliCondition: "Jua" },
      { name: "Northern Tanzania", temp: 26, condition: "Light Rain", rainChance: "60%", swahiliCondition: "Mvua Nyepesi" },
      { name: "Uganda Central", temp: 25, condition: "Thunderstorms", rainChance: "85%", swahiliCondition: "Radi na Mvua" }
    ];
    res.json(regions);
  });

  app.get("/api/market-prices", (req, res) => {
    const prices = [
      { crop: "Maize", price: "KES 3,200", unit: "90kg bag", trend: "up", swahiliCrop: "Mahindi" },
      { crop: "Cassava", price: "KES 1,500", unit: "50kg bag", trend: "stable", swahiliCrop: "Muhogo" },
      { crop: "Rice", price: "KES 6,500", unit: "100kg bag", trend: "down", swahiliCrop: "Mpunga" },
      { crop: "Beans", price: "KES 8,000", unit: "90kg bag", trend: "up", swahiliCrop: "Maharage" }
    ];
    res.json(prices);
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
