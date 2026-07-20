import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { makePet } from "./lib/pets.js";

const app = express();
const PORT = 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.join(__dirname, "frontend", "dist");
const hasFrontendBuild = fs.existsSync(path.join(frontendDist, "index.html"));

app.use(cors());

app.get("/api/pets", async (req, res) => {
  const pets = [await makePet(1), await makePet(2), await makePet(3)];
  res.json(pets);
});

app.post("/api/adopt/:id", (req, res) => res.json({ message: "Adopted!" }));
app.delete("/api/return/:id", (req, res) => res.json({ message: "Returned!" }));

if (hasFrontendBuild) {
  app.use(express.static(frontendDist));

  app.get(/.*/, (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.resolve(frontendDist, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.type("html").send(`<!doctype html>
<html>
  <body style="font-family: sans-serif; padding: 2rem; max-width: 640px; margin: 0 auto;">
    <h1>PetPal API is running</h1>
    <p>Start the full app with:</p>
    <pre>cd backend\nnpm run dev</pre>
    <p>Then open <a href="http://localhost:5173">http://localhost:5173</a></p>
    <p>Or build and serve everything on this port:</p>
    <pre>cd backend\nnpm run start</pre>
  </body>
</html>`);
  });
}

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`PetPal running at http://localhost:${PORT}`);
  if (hasFrontendBuild) {
    console.log("Serving frontend from /");
  } else {
    console.log("Dev mode: run npm run dev and open http://localhost:5173");
  }
});
