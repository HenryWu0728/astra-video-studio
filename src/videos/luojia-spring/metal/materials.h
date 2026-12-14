// Shared material indices and camera packet. Axes: y up, z toward the entrance.
enum Material {
  Limestone, Trim, Granite, Mortar, Stucco, DarkStone, WallBrick, Terrace, Road, Walk,
  Porcelain, Celadon, Gold, Copper, Garnet, Rosewood, Charcoal, Bronze, Window, Glass,
  Inscription, SealText, StreetLight, Paint, Enamel, Rubber, Steel, Leather, Basket,
  Bark, Leaf, FineLeaf, Blossom, Flower, Blush, Filament, Pollen, Sepal, Lawn, Hill,
  Skyline, CityGlass, Pier, Lake, Paper, Underside, Fold, GoldPaper, Ivory,
  Pin, Cotton, Navy, Skin, Hair, Ochre, Indigo, Sage, Denim, Lamp, Scatter, Swallow
};
struct View {
  Q eye, right, up, dir, image, shake, light, shadow, air, key, ambient, lens, flyer, nose, wing;
};
