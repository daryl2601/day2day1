// Everyday dishes with rough cost tiers. Pantry items (oil, salt, onion, seasoning, water) are assumed.
export const PANTRY = 'oil, salt, onion, seasoning cubes and water';
export const ING: [string, string][] = [
  ['rice', 'Rice'], ['beans', 'Beans'], ['yam', 'Yam'], ['plantain', 'Plantain'], ['eggs', 'Eggs'], ['tomato', 'Tomatoes'], ['pepper', 'Fresh pepper'],
  ['spaghetti', 'Spaghetti'], ['noodles', 'Noodles'], ['garri', 'Garri'], ['flour', 'Flour'], ['egusi', 'Egusi'], ['vegetable', 'Vegetables (ugu, spinach)'],
  ['okra', 'Okra'], ['fish', 'Fish'], ['chicken', 'Chicken'], ['bread', 'Bread'], ['potato', 'Irish potato'], ['sweetpotato', 'Sweet potato'], ['oats', 'Oats'],
  ['groundnut', 'Groundnut'], ['ogbono', 'Ogbono'], ['ogi', 'Ogi (pap)'], ['sardine', 'Sardine'], ['milk', 'Milk'], ['sugar', 'Sugar'],
];
export interface Dish { name: string; tier: 1 | 2 | 3; mins: number; need: string[]; steps: string[] }
// tier 1 is roughly under ₦1,500 for a small family, tier 2 about ₦1,500 to ₦4,000, tier 3 above that. Prices move, so treat as a guide.
export const DISHES: Dish[] = [
  { name: 'Jollof rice', tier: 2, mins: 60, need: ['rice', 'tomato', 'pepper'], steps: ['Blend tomatoes and pepper, then boil the mix until the water dries.', 'Fry the paste in hot oil with onion for 10 minutes until it darkens.', 'Add stock or water and seasoning, then wash the rice and stir it in.', 'Cover tightly on low heat until the rice is soft, then fluff.'] },
  { name: 'Rice and tomato stew', tier: 1, mins: 45, need: ['rice', 'tomato'], steps: ['Boil rice until just soft, drain and rinse.', 'Fry blended tomato and onion in oil until the oil floats.', 'Season and simmer 10 minutes. Serve over the rice.'] },
  { name: 'Fried rice', tier: 2, mins: 50, need: ['rice', 'vegetable'], steps: ['Parboil rice with a little seasoning and drain.', 'Stir-fry chopped vegetables and onion in oil for 3 minutes.', 'Add the rice, a pinch of curry and seasoning and toss on high heat for 5 minutes.'] },
  { name: 'Sardine stew and rice', tier: 1, mins: 40, need: ['sardine', 'tomato', 'rice'], steps: ['Cook the rice and set it aside.', 'Fry blended tomato and onion, then add the sardine and break it gently.', 'Season, simmer 5 minutes and serve with the rice.'] },
  { name: 'Fish stew and rice', tier: 2, mins: 50, need: ['fish', 'tomato', 'rice'], steps: ['Season and fry or steam the fish.', 'Make a tomato stew and add the fish for the last 5 minutes.', 'Serve with boiled rice.'] },
  { name: 'Beans porridge', tier: 1, mins: 70, need: ['beans'], steps: ['Boil washed beans until soft.', 'Add palm oil or vegetable oil, onion, pepper and seasoning.', 'Mash a few beans to thicken and simmer 10 minutes.'] },
  { name: 'Beans and fried plantain', tier: 2, mins: 75, need: ['beans', 'plantain'], steps: ['Cook the beans until soft and season well.', 'Slice plantain and fry in hot oil until golden.', 'Serve together.'] },
  { name: 'Moi moi', tier: 2, mins: 80, need: ['beans', 'pepper'], steps: ['Soak and peel the beans, then blend with pepper and onion.', 'Stir in oil, seasoning and a little water.', 'Pour into foil or cups and steam for 45 minutes. Add an egg if you have one.'] },
  { name: 'Akara and pap', tier: 1, mins: 45, need: ['beans', 'ogi'], steps: ['Blend peeled beans with pepper and onion into a thick batter and whip it.', 'Drop spoonfuls into hot oil and fry until brown.', 'Mix ogi with cold water, pour on boiling water while stirring, and serve together.'] },
  { name: 'Yam and egg sauce', tier: 2, mins: 40, need: ['yam', 'eggs', 'tomato'], steps: ['Boil yam slices with a pinch of salt.', 'Fry tomato, pepper and onion, then scramble the eggs into the sauce.', 'Serve the yam with the sauce.'] },
  { name: 'Boiled yam and stew', tier: 2, mins: 40, need: ['yam', 'tomato'], steps: ['Boil yam until a fork goes in easily.', 'Prepare a simple tomato and pepper stew.', 'Serve hot.'] },
  { name: 'Dodo and egg', tier: 1, mins: 20, need: ['plantain', 'eggs'], steps: ['Slice ripe plantain and fry until golden.', 'Scramble or fry the eggs with onion and pepper.', 'Serve together.'] },
  { name: 'Plantain porridge', tier: 2, mins: 40, need: ['plantain', 'pepper'], steps: ['Cube plantain and boil in water with pepper and onion.', 'Add palm oil, seasoning and some greens if you have them.', 'Simmer until the plantain is soft and the sauce thickens.'] },
  { name: 'Egusi soup', tier: 3, mins: 60, need: ['egusi', 'vegetable'], steps: ['Fry onion in palm oil, then add ground egusi mixed to a paste.', 'Add stock, pepper and seasoning and cook 15 minutes.', 'Add fish or meat if you have it, then the vegetables for the last 5 minutes.'] },
  { name: 'Efo riro', tier: 2, mins: 45, need: ['vegetable', 'pepper'], steps: ['Blend pepper and onion and fry in palm oil until thick.', 'Add seasoning and any fish or meat.', 'Stir in chopped vegetables and cook 5 minutes.'] },
  { name: 'Okra soup and eba', tier: 2, mins: 40, need: ['okra', 'garri'], steps: ['Chop the okra and cook with pepper, stock and oil for 8 minutes.', 'Add fish or meat if you have it and season.', 'Stir garri into hot water to make eba and serve.'] },
  { name: 'Ogbono soup', tier: 3, mins: 50, need: ['ogbono'], steps: ['Grind ogbono and mix with a little palm oil.', 'Add hot stock and stir until it draws.', 'Add seasoning, pepper and greens, then simmer 10 minutes.'] },
  { name: 'Spaghetti and stew', tier: 1, mins: 30, need: ['spaghetti', 'tomato'], steps: ['Boil spaghetti, drain and rinse.', 'Fry blended tomato and onion with seasoning.', 'Toss together or serve the sauce on top.'] },
  { name: 'Indomie and egg', tier: 1, mins: 10, need: ['noodles', 'eggs'], steps: ['Boil the noodles for two minutes and drain most of the water.', 'Add the seasoning, onion and a fried or boiled egg.', 'Stir and eat hot.'] },
  { name: 'Soaked garri and groundnut', tier: 1, mins: 5, need: ['garri', 'groundnut'], steps: ['Pour cold water over garri in a bowl.', 'Add sugar and milk if you have them.', 'Eat with groundnut on the side.'] },
  { name: 'Pancakes', tier: 1, mins: 25, need: ['flour', 'eggs', 'milk'], steps: ['Whisk flour, egg, milk, sugar and a pinch of salt into a smooth batter.', 'Pour a thin layer into a hot oiled pan.', 'Flip when bubbles form and cook the other side.'] },
  { name: 'Puff-puff', tier: 1, mins: 90, need: ['flour', 'sugar'], steps: ['Mix flour, sugar, salt and yeast with warm water into a thick batter.', 'Cover and let it rise for one hour.', 'Drop spoonfuls into hot oil and fry until golden.'] },
  { name: 'Egg sandwich', tier: 1, mins: 10, need: ['bread', 'eggs'], steps: ['Scramble eggs with onion and pepper.', 'Fill the bread and toast lightly if you like.'] },
  { name: 'Potato and egg sauce', tier: 2, mins: 35, need: ['potato', 'eggs', 'tomato'], steps: ['Boil or fry chunks of potato.', 'Make a tomato sauce and stir in the eggs.', 'Serve with the potato.'] },
  { name: 'Sweet potato and egg sauce', tier: 2, mins: 35, need: ['sweetpotato', 'eggs', 'tomato'], steps: ['Boil slices of sweet potato until soft.', 'Fry tomato, pepper and onion and add the eggs.', 'Serve together.'] },
  { name: 'Chicken pepper soup', tier: 3, mins: 50, need: ['chicken', 'pepper'], steps: ['Season the chicken and boil it with onion.', 'Add pepper soup spice and fresh pepper.', 'Simmer 15 minutes and serve hot.'] },
  { name: 'Chicken stew and rice', tier: 3, mins: 70, need: ['chicken', 'tomato', 'rice'], steps: ['Season and boil, then fry the chicken.', 'Make a rich tomato and pepper stew and add the chicken.', 'Serve with boiled rice.'] },
  { name: 'Oatmeal', tier: 1, mins: 10, need: ['oats'], steps: ['Boil oats in water for 5 minutes.', 'Sweeten with sugar or honey, and add milk if you have it.'] },
  { name: 'Pap (akamu) and milk', tier: 1, mins: 10, need: ['ogi', 'milk', 'sugar'], steps: ['Mix ogi with cold water.', 'Pour in boiling water while stirring until it thickens.', 'Add sugar and milk.'] },
];
export function matchDishes(have: string[], maxTier: number) {
  return DISHES.filter((d) => d.tier <= maxTier).map((d) => {
    const got = d.need.filter((n) => have.includes(n)); const miss = d.need.filter((n) => !have.includes(n));
    return { d, got: got.length, miss, score: got.length / d.need.length };
  }).filter((m) => m.got > 0).sort((a, b) => b.score - a.score || a.miss.length - b.miss.length || a.d.tier - b.d.tier);
}
export const ingLabel = (k: string) => ING.find((i) => i[0] === k)?.[1] ?? k;
