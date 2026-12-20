// Each food: id, name, value (1-10, hidden from player), fact, and art.
// art is either { type: "shape", shape, color } (built-in cartoon template)
// or { type: "image", src } (a data URL, e.g. uploaded via the admin page).
// Every food here also has a photo sticker, assets/foods/<id>.webp, which
// renderFoodArt shows in place of its default shape (see foodShapes.js).
export const FOODS = [
  // Fruits (high value)
  { id: "apple", name: "Apple", value: 8, fact: "Apples have fiber that helps your tummy feel happy and full.", art: { type: "shape", shape: "roundFruit", color: "#e0523f" } },
  { id: "banana", name: "Banana", value: 8, fact: "Bananas are packed with potassium, which helps your muscles work.", art: { type: "shape", shape: "crescent", color: "#f4d03f" } },
  { id: "orange", name: "Orange", value: 8, fact: "One orange has almost all the vitamin C you need in a day!", art: { type: "shape", shape: "roundFruit", color: "#f39c12" } },
  { id: "strawberry", name: "Strawberry", value: 9, fact: "Strawberries have more vitamin C than oranges, ounce for ounce!", art: { type: "shape", shape: "berry", color: "#e74c3c" } },
  { id: "grapes", name: "Grapes", value: 7, fact: "Grapes are mostly water, which helps keep you hydrated.", art: { type: "shape", shape: "cluster", color: "#8e44ad" } },
  { id: "watermelon", name: "Watermelon", value: 7, fact: "Watermelon is 92% water and full of vitamin A.", art: { type: "shape", shape: "wedge", color: "#e74c3c" } },
  { id: "blueberries", name: "Blueberries", value: 9, fact: "Blueberries are called a 'superfood' because of all their good stuff.", art: { type: "shape", shape: "berry", color: "#3b5998" } },
  { id: "pineapple", name: "Pineapple", value: 7, fact: "Pineapples take almost 2 years to grow!", art: { type: "shape", shape: "spiky", color: "#f1c40f" } },

  // Vegetables (high value)
  { id: "carrot", name: "Carrot", value: 9, fact: "Carrots get their orange color from beta-carotene, good for your eyes.", art: { type: "shape", shape: "cone", color: "#e67e22" } },
  { id: "broccoli", name: "Broccoli", value: 10, fact: "Broccoli has more protein than most other vegetables.", art: { type: "shape", shape: "tree", color: "#27ae60" } },
  { id: "spinach", name: "Spinach", value: 10, fact: "Spinach is loaded with iron, which helps carry oxygen in your blood.", art: { type: "shape", shape: "leafy", color: "#2ecc71" } },
  { id: "bellPepper", name: "Bell Pepper", value: 8, fact: "Red bell peppers have even more vitamin C than oranges.", art: { type: "shape", shape: "bell", color: "#c0392b" } },
  { id: "tomato", name: "Tomato", value: 7, fact: "Tomatoes have lycopene, a nutrient that gives them their red color.", art: { type: "shape", shape: "roundFruit", color: "#e74c3c" } },
  { id: "cucumber", name: "Cucumber", value: 6, fact: "Cucumbers are about 95% water — great for staying hydrated.", art: { type: "shape", shape: "log", color: "#2ecc71" } },
  { id: "sweetPotato", name: "Sweet Potato", value: 9, fact: "Sweet potatoes have tons of vitamin A to help you see well.", art: { type: "shape", shape: "blob", color: "#d35400" } },
  { id: "corn", name: "Corn", value: 6, fact: "Corn is technically both a vegetable and a whole grain!", art: { type: "shape", shape: "log", color: "#f1c40f" } },

  // Whole grains (medium-high value)
  { id: "brownRice", name: "Brown Rice", value: 6, fact: "Brown rice keeps its outer layer, giving it more fiber than white rice.", art: { type: "shape", shape: "grainBowl", color: "#a9744f" } },
  { id: "wholeBread", name: "Whole Grain Bread", value: 6, fact: "Whole grains give you energy that lasts longer than sugary snacks.", art: { type: "shape", shape: "loaf", color: "#c78c4d" } },
  { id: "oatmeal", name: "Oatmeal", value: 7, fact: "Oats can help keep your heart healthy.", art: { type: "shape", shape: "grainBowl", color: "#d2b48c" } },
  { id: "quinoa", name: "Quinoa", value: 7, fact: "Quinoa has all the amino acids your body needs — a complete protein!", art: { type: "shape", shape: "grainBowl", color: "#e8d5a3" } },

  // Proteins/dairy (medium value)
  { id: "egg", name: "Egg", value: 6, fact: "Eggs are packed with protein to help build strong muscles.", art: { type: "shape", shape: "egg", color: "#f9e79f" } },
  { id: "yogurt", name: "Yogurt", value: 6, fact: "Yogurt has probiotics — good bacteria that help your gut.", art: { type: "shape", shape: "cup", color: "#ecf0f1" } },
  { id: "cheese", name: "Cheese", value: 4, fact: "Cheese has calcium to help build strong bones.", art: { type: "shape", shape: "wedge", color: "#f4d03f" } },
  { id: "almonds", name: "Almonds", value: 6, fact: "Almonds have healthy fats that are good for your brain.", art: { type: "shape", shape: "cluster", color: "#c19a6b" } },

  // Fast food / processed (low value)
  { id: "burger", name: "Cheeseburger", value: 2, fact: "Fast food burgers are often high in salt and saturated fat.", art: { type: "shape", shape: "burger", color: "#a9744f" } },
  { id: "fries", name: "French Fries", value: 2, fact: "Fries are deep-fried, which adds a lot of extra fat.", art: { type: "shape", shape: "fries", color: "#f1c40f" } },
  { id: "pizza", name: "Pizza Slice", value: 3, fact: "Pizza can be part of a balanced meal, but too much cheese and pepperoni adds lots of sodium.", art: { type: "shape", shape: "wedge", color: "#e67e22" } },
  { id: "hotdog", name: "Hot Dog", value: 2, fact: "Hot dogs are a processed meat that's high in sodium.", art: { type: "shape", shape: "log", color: "#c0392b" } },
  { id: "chickenNuggets", name: "Chicken Nuggets", value: 3, fact: "Nuggets are often breaded and fried, adding extra fat and calories.", art: { type: "shape", shape: "cluster", color: "#f39c12" } },
  { id: "instantNoodles", name: "Instant Noodles", value: 2, fact: "Instant noodles are often very high in sodium.", art: { type: "shape", shape: "grainBowl", color: "#f4d03f" } },
  { id: "chips", name: "Potato Chips", value: 1, fact: "Chips are ultra-processed and have very little fiber or protein.", art: { type: "shape", shape: "chipStack", color: "#f1c40f" } },

  // Sugary treats (lowest value)
  { id: "soda", name: "Soda", value: 1, fact: "One can of soda can have up to 10 teaspoons of sugar!", art: { type: "shape", shape: "cup", color: "#8b4513" } },
  { id: "candy", name: "Candy", value: 1, fact: "Candy gives you a quick sugar rush, then a crash — with no nutrients.", art: { type: "shape", shape: "swirl", color: "#e91e8c" } },
  { id: "donut", name: "Donut", value: 1, fact: "Donuts are fried dough loaded with sugar and little nutrition.", art: { type: "shape", shape: "donut", color: "#e6a4d3" } },
  { id: "cupcake", name: "Cupcake", value: 1, fact: "Cupcakes are mostly sugar and fat, with almost no fiber.", art: { type: "shape", shape: "cupcake", color: "#f7b7d2" } },
  { id: "iceCream", name: "Ice Cream", value: 2, fact: "Ice cream is a treat food — tasty, but high in sugar.", art: { type: "shape", shape: "cone", color: "#f5deb3" } },
  { id: "cookie", name: "Cookie", value: 2, fact: "Cookies are mostly sugar, butter, and white flour.", art: { type: "shape", shape: "roundFruit", color: "#c78c4d" } },
];
