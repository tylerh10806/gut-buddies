// 10 tiers, ordered worst -> best. minScore is inclusive lower bound of the 6-pick total (range 6-60).
export const GUT_BUDDIES = [
  { tier: 1, id: "sludge", name: "Sludge Slorp", minScore: 6, colors: ["#6b6255", "#4a4438"], shape: "sludge", face: "grumpy" },
  { tier: 2, id: "muck", name: "Muddy Muck", minScore: 11, colors: ["#7d6a4f", "#5c4a33"], shape: "blob", face: "grumpy" },
  { tier: 3, id: "grubb", name: "Grubb", minScore: 17, colors: ["#8a9a5b", "#5f6e3a"], shape: "blob", face: "meh" },
  { tier: 4, id: "peb", name: "Peb the Pebble", minScore: 23, colors: ["#9fb3c8", "#6d8299"], shape: "rock", face: "meh" },
  { tier: 5, id: "fenn", name: "Fenn", minScore: 29, colors: ["#5fb3a3", "#3d8577"], shape: "droplet", face: "content" },
  { tier: 6, id: "zog", name: "Zippy Zog", minScore: 35, colors: ["#4fc3e0", "#2d92ad"], shape: "diamond", face: "happy" },
  { tier: 7, id: "flare", name: "Flare", minScore: 41, colors: ["#ff9f43", "#e8781f"], shape: "flame", face: "happy" },
  { tier: 8, id: "buzzo", name: "Buzzo", minScore: 46, colors: ["#ffd54f", "#f5a623"], shape: "hexagon", face: "excited" },
  { tier: 9, id: "nova", name: "Nova", minScore: 51, colors: ["#c77dff", "#9d4edd"], shape: "burst", face: "excited" },
  { tier: 10, id: "starbeam", name: "Starbeam", minScore: 56, colors: ["#ffe066", "#ffd60a"], shape: "star", face: "beaming" },
];

export function buddyForScore(score) {
  let result = GUT_BUDDIES[0];
  for (const b of GUT_BUDDIES) {
    if (score >= b.minScore) result = b;
  }
  return result;
}
