// Hardcoded catalogue. In a Shopify build this would come from product.variants.
const PRODUCT = {
  name: "Sanganer Wrap Dress",
  price: 3490,
  colors: [
    { id: "terracotta", name: "Terracotta", image: "images/dress-terracotta.svg" },
    { id: "indigo", name: "Indigo", image: "images/dress-indigo.svg" },
    { id: "sage", name: "Sage", image: "images/dress-sage.svg" }
  ],
  sizes: ["XS", "S", "M", "L", "XL"],
  // Units available for each colour and size
  stock: {
    terracotta: { XS: 2, S: 5, M: 3, L: 0, XL: 1 },
    indigo:     { XS: 0, S: 2, M: 6, L: 4, XL: 0 },
    sage:       { XS: 3, S: 0, M: 1, L: 2, XL: 5 }
  }
};

const RELATED = [
  { name: "Handwoven Jute Tote", price: 1890, image: "images/tote.svg" },
  { name: "Silk Blend Stole", price: 1290, image: "images/scarf.svg" },
  { name: "Leather Strap Sandals", price: 2450, image: "images/sandals.svg" },
  { name: "Brass Drop Earrings", price: 890, image: "images/earrings.svg" }
];

const CATALOG = [
  { id: "kurta", name: "Block Print Kurta", category: "clothing", price: 2190, image: "images/kurta.svg", stock: { S: 3, M: 5, L: 0 } },
  { id: "shirt", name: "Linen Relaxed Shirt", category: "clothing", price: 1990, image: "images/shirt.svg", stock: { S: 0, M: 4, L: 2 } },
  { id: "skirt", name: "Pleated Midi Skirt", category: "clothing", price: 2390, image: "images/skirt.svg", stock: { S: 2, M: 1, L: 3 } },
  { id: "jacket", name: "Cotton Twill Jacket", category: "clothing", price: 4290, image: "images/jacket.svg", stock: { S: 0, M: 0, L: 0 } },
  { id: "tote", name: "Handwoven Jute Tote", category: "accessories", price: 1890, image: "images/tote.svg", stock: { "One size": 6 } },
  { id: "stole", name: "Silk Blend Stole", category: "accessories", price: 1290, image: "images/scarf.svg", stock: { "One size": 4 } },
  { id: "sandals", name: "Leather Strap Sandals", category: "accessories", price: 2450, image: "images/sandals.svg", stock: { "37": 2, "38": 0, "39": 3 } },
  { id: "earrings", name: "Brass Drop Earrings", category: "accessories", price: 890, image: "images/earrings.svg", stock: { "One size": 1 } }
];
