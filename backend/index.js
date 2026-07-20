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

app.use(cors());

app.get("/api/pets", async (req, res) => {
  const pets = [await makePet(1), await makePet(2), await makePet(3)];
  res.json(pets);
});

app.post("/api/adopt/:id", (req, res) => res.json({ message: "Adopted!" }));
app.delete("/api/return/:id", (req, res) => res.json({ message: "Returned!" }));

if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));

  app.get(/.*/, (req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(frontendDist, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.redirect("http://localhost:5173");
  });

  app.get(/.*/, (req, res) => {
    if (req.path.startsWith("/api")) {
      return res.status(404).json({ error: "Not found" });
    }

    res.send(`
      <html>
        <body style="font-family: sans-serif; padding: 2rem; max-width: 640px; margin: 0 auto;">
          <h1>PetPal API is running</h1>
          <p>The React app runs separately during development.</p>
          <p><strong>Open the app:</strong> <a href="http://localhost:5173">http://localhost:5173</a></p>
          <p>Make sure you started both servers:</p>
          <pre>cd backend\nnpm run dev</pre>
          <p>Or build the frontend and serve everything on port 3000:</p>
          <pre>cd backend\nnpm run start</pre>
        </body>
      </html>
    `);
  });
}

app.listen(PORT, () => {
  console.log(`PetPal running at http://localhost:${PORT}`);
  if (fs.existsSync(frontendDist)) {
    console.log("Serving frontend from /");
  } else {
    console.log("API only — run npm run dev and open http://localhost:5173");
  }
});
