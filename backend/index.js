import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { makePet } from "./lib/pets.js";

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.resolve(__dirname, "frontend", "dist");
const indexHtml = path.join(frontendDist, "index.html");
const hasFrontendBuild = fs.existsSync(indexHtml);

app.use(cors());

app.get("/api/pets", async (req, res) => {
  try {
    const pets = await Promise.all([makePet(1), makePet(2), makePet(3)]);
    res.json(pets);
  } catch (err) {
    console.error("Failed to load pets:", err.message);
    res.status(500).json({ error: "Failed to load pets" });
  }
});

app.post("/api/adopt/:id", (req, res) => {
  res.json({ message: "Adopted!" });
});

app.delete("/api/return/:id", (req, res) => {
  res.json({ message: "Returned!" });
});

if (hasFrontendBuild) {
  app.use(express.static(frontendDist, { index: false }));

  app.get("/", (_req, res) => {
    res.sendFile(indexHtml);
  });

  app.get(/.*/, (req, res) => {
    if (req.path.startsWith("/api")) {
      return res.status(404).json({ error: "API route not found" });
    }
    res.sendFile(indexHtml);
  });
} else {
  app.get("/", (_req, res) => {
    res.type("html").send(`<!doctype html>
<html>
  <body style="font-family: sans-serif; padding: 2rem;">
    <h1>PetPal API is running</h1>
    <p>Build the frontend first:</p>
    <pre>npm run build:frontend</pre>
    <p>Or start dev mode:</p>
    <pre>npm run dev</pre>
    <p>Then open <a href="http://localhost:5173">http://localhost:5173</a></p>
  </body>
</html>`);
  });
}

app.listen(PORT, () => {
  console.log(`PetPal running at http://localhost:${PORT}`);
  console.log(
    hasFrontendBuild
      ? "Frontend + API ready on port 3000"
      : "API only — run npm run dev and open http://localhost:5173",
  );
});
