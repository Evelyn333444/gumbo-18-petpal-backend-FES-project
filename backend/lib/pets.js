export async function dogPic() {
  const res = await fetch("https://dog.ceo/api/breeds/image/random");
  const data = await res.json();
  return data.message;
}

export async function catPic() {
  const res = await fetch("https://api.thecatapi.com/v1/images/search");
  const data = await res.json();
  return data[0].url;
}

export async function makePet(id) {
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
