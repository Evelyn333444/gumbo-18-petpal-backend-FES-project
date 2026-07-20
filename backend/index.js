import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const app = express();
const PORT = 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendDist = path.join(__dirname, "frontend", "dist");

app.use(cors());

async function dogPic() {
  const res = await fetch("https://dog.ceo/api/breeds/image/random");
  const data = await res.json();
  return data.message;
}

async function catPic() {
  const res = await fetch("https://api.thecatapi.com/v1/images/search");
  const data = await res.json();
  return data[0].url;
}

async function makePet(id) {
  const names = ["Luna", "Max", "Gumbo", "Patricia"];
  const types = ["Cat", "Dog", "Fish"];
  const traits = ["Playful", "Shy", "Grumpy", "Curious"];
  const type = types[Math.floor(Math.random() * types.length)];

  let image;
  if (type === "Dog") image = await dogPic();
  else if (type === "Cat") image = await catPic();
  else image = "https://picsum.photos/200/200";

  return {
    id,
    name: names[Math.floor(Math.random() * names.length)],
    type,
    trait: traits[Math.floor(Math.random() * traits.length)],
    image,
    adopted: false,
  };
}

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
    res.send(`
      <html>
        <body style="font-family: sans-serif; padding: 2rem;">
          <h1>PetPal API is running</h1>
          <p>The frontend is not built yet. Run one of these:</p>
          <pre>npm run dev</pre>
          <p>Then open <a href="http://localhost:5173">http://localhost:5173</a></p>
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
