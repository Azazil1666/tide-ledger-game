// species.js — the 48 harbour species: names, silhouettes, colours, rarity, price, habitat.
// Each row: [name, shape, body, belly, fin, pattern, rarity, basePrice, minKg, maxKg, spots, baits, times]
// spots: 0 pier 1 wreck 2 kelp 3 bell tower 4 channel 5 deep hole
// baits: indexes into BAITS in spots.js · times: dawn day dusk night
const R = [
["Lantern Minnow","sleek","#c8d6e5","#f4f8ff","#7fa8c9","stripe","common",6,0.1,0.4,[0,2],[0,1,4],["dawn","day","dusk"]],
["Pier Sprat","sleek","#9fb8c8","#e8f2f8","#5f86a3","stripe","common",7,0.1,0.5,[0,4],[0,1],["day","dusk"]],
["Harbour Gudgeon","round","#8a7a5c","#d8c9a3","#6b5c40","spots","common",8,0.2,0.7,[0,2],[2,3],["day"]],
["Kelp Perch","round","#5f8f5a","#cfe3b8","#3d6b38","bands","common",11,0.3,1.1,[2],[2,5],["day","dusk"]],
["Bell Rope Bream","round","#b8a888","#efe6cc","#8a7a52","bands","common",12,0.4,1.4,[3,0],[3,6],["dawn","day"]],
["Channel Smelt","sleek","#a8c8d8","#eef8ff","#6f9ab5","plain","common",9,0.1,0.6,[4],[0,1,7],["dawn","dusk"]],
["Wreck Pollack","sleek","#6b7f6e","#cfd8c2","#46543f","stripe","common",14,0.5,1.8,[1,4],[7,8],["day","dusk"]],
["Mudskipper","round","#7a6a4f","#c9b48a","#54452c","spots","common",10,0.2,0.8,[0,2],[2,9],["dawn","day"]],
["Glass Eel","eel","#bfe3e0","#ffffff","#7fc4bd","plain","uncommon",22,0.2,0.9,[4,5],[1,10],["night","dusk"]],
["Copper Dace","sleek","#c47a3d","#f2d3a3","#8f4f1e","stripe","common",13,0.3,1.0,[0,4],[4,5],["day"]],
["Silt Catfish","cat","#5c5a6e","#a8a4bc","#3a3850","spots","uncommon",26,0.8,3.2,[5,1],[9,3],["night","dusk"]],
["Tidepool Blenny","spiky","#7a9a6b","#d3e6bd","#4f6e42","spots","common",9,0.1,0.5,[2,0],[2,5],["day"]],
["Storm Mackerel","sleek","#3d6e8f","#d7ecf7","#224a66","bands","uncommon",24,0.4,1.6,[4],[7,8],["dawn","dusk","day"]],
["Rustfin Roach","round","#a85f3d","#ecd0ac","#743c1e","plain","common",11,0.3,1.2,[0,3],[3,4],["day","dusk"]],
["Kelp Dragonet","spiky","#4f7a4a","#b9d98f","#2f5228","bands","uncommon",28,0.3,1.1,[2],[5,10],["dusk","night"]],
["Bell Tower Tench","round","#6e7a3d","#d8e0a8","#49521f","plain","uncommon",27,0.7,2.6,[3],[6,3],["dawn","dusk"]],
["Wreck Conger","eel","#4a4a55","#9a9aa8","#2c2c38","plain","uncommon",32,1.2,5.0,[1,5],[8,9],["night"]],
["Channel Pike","sleek","#5a7a4f","#d9e8bd","#38522c","spots","uncommon",30,0.9,3.8,[4,2],[7,11],["dawn","day"]],
["Drowned Haddock","round","#8f9aa8","#e6edf2","#5c6878","stripe","common",15,0.5,2.0,[1,4],[8,1],["day"]],
["Lantern Koi","koi","#e8e2d4","#ffffff","#c94f2e","spots","rare",68,0.8,3.4,[0,3],[6,11],["dusk","night"]],
["Ember Koi","koi","#c94f2e","#f7e3c2","#8f2e14","bands","rare",74,0.8,3.6,[3,0],[6,11],["dawn","dusk"]],
["Deep Hole Ling","eel","#3d4a6e","#a8bce0","#22304f","stripe","rare",66,1.5,6.5,[5],[9,10],["night","dusk"]],
["Silver Harbour King","sleek","#dfe9f2","#ffffff","#8fb3cc","stripe","legendary",420,4.0,11.0,[4,5,0],[11,7],["dusk","night"]],
["Bell Saint Carp","round","#d8b25c","#fbeec2","#a87c22","spots","rare",82,1.4,5.2,[3],[6,11],["dawn"]],
["Wreck Admiral","cat","#54423a","#b89a82","#33261e","bands","rare",88,2.0,7.5,[1],[9,8],["night","dusk"]],
["Kelp Queen Wrasse","round","#2e8f7a","#bfeee0","#17614e","bands","rare",79,0.7,2.9,[2],[10,5],["day","dusk"]],
["Night Channel Ray","ray","#3a4460","#8fa3c9","#232c42","spots","rare",92,2.5,9.0,[4,5],[9,10],["night"]],
["Pier Ghost Mullet","sleek","#cfd8dc","#ffffff","#90a4ae","plain","uncommon",25,0.4,1.7,[0],[4,1],["dawn","night"]],
["Storm Glassfish","sleek","#aee6f5","#ffffff","#5fb8d9","stripe","rare",71,0.3,1.2,[4],[10,11],["dusk"]],
["Harbour Sturgeon","shark","#6e7a82","#d4dee2","#45525a","spots","rare",110,3.0,12.0,[5,4],[9,8],["dawn","night"]],
["Cinder Trout","sleek","#8f5a4a","#eecfb8","#5f3826","spots","uncommon",29,0.5,2.2,[4,3],[5,7],["dawn","day"]],
["Velvet Angler","angler","#2e2a3d","#6e648f","#171423","spots","rare",96,0.9,4.1,[5],[10,9],["night"]],
["Golden Ledger Carp","koi","#e9b93d","#fff3c2","#b8860b","stripe","legendary",460,2.2,7.8,[3,0],[11,6],["dawn","dusk"]],
["Drowned Bell Eel","eel","#5c6e8f","#c2d4ee","#384a68","bands","rare",84,1.0,4.6,[3,5],[10,1],["night"]],
["Kelp Serpent","eel","#3d7a3d","#bfe3a8","#224f22","bands","rare",90,1.3,5.8,[2,5],[10,5],["dusk","night"]],
["Channel Barracuda","sleek","#7a8f9a","#e8f2f5","#4a5f6b","bands","uncommon",34,1.0,4.4,[4],[7,8],["day","dusk"]],
["Wreck Turbot","flat","#8a7a63","#d9cbb0","#5f5040","spots","uncommon",31,0.8,3.5,[1],[8,3],["day","dusk"]],
["Pier Lanternfish","angler","#f2c14e","#fff0bd","#c98f1e","plain","uncommon",27,0.2,0.9,[0],[10,4],["night"]],
["Dusk Herring Shoal","sleek","#b8c9d9","#f2f8ff","#7a99b5","stripe","common",8,0.1,0.4,[4,0],[0,1],["dusk"]],
["Mossback Bass","round","#4f6e4f","#c9dcb8","#2f4a2f","spots","uncommon",33,0.9,3.9,[2,1],[7,5],["dawn","day"]],
["Storm Petrel Skate","ray","#5c6b7a","#b9c9d6","#38454f","plain","uncommon",36,1.4,5.5,[4,1],[8,9],["dusk","day"]],
["Deep Ledger Leviathan","shark","#1f2a44","#7fd4e8","#0d1526","stripe","legendary",620,8.0,22.0,[5],[11,10],["night"]],
["Bell Choir Perch","round","#c9a86a","#f7ecd2","#96742e","bands","uncommon",23,0.4,1.9,[3],[6,4],["day","dawn"]],
["Wreck Lantern Shark","shark","#4a5a6e","#aebfd0","#2c3846","spots","rare",104,2.8,10.5,[1,5],[9,8],["night","dusk"]],
["Kelp Pearl Goby","round","#e8dcc2","#ffffff","#b8a678","spots","uncommon",21,0.1,0.6,[2],[2,10],["day"]],
["Channel Moonfish","flat","#d9e2ec","#ffffff","#9fb3c8","stripe","rare",77,0.6,2.8,[4],[10,7],["night","dusk"]],
["Harbour Widow Catfish","cat","#332e3d","#7a7291","#1a1626","plain","rare",87,1.8,7.2,[5,0],[9,3],["night"]],
["First Light Salmon","sleek","#d97a5c","#fbe0cf","#a84a2e","spots","rare",85,1.2,5.6,[4,3],[7,11],["dawn"]]
];
export const RARITY = {
  common:    { label: "COMMON",    frame: "#9fb8c8", weight: 100 },
  uncommon:  { label: "UNCOMMON",  frame: "#5fd68a", weight: 42 },
  rare:      { label: "RARE",      frame: "#4db8ff", weight: 13 },
  legendary: { label: "LEGENDARY", frame: "#ffd23d", weight: 2.2 }
};
export const SPECIES = R.map((r, i) => ({
  id: i, name: r[0], shape: r[1], body: r[2], belly: r[3], fin: r[4], pattern: r[5],
  rarity: r[6], basePrice: r[7], minKg: r[8], maxKg: r[9], spots: r[10], baits: r[11], times: r[12]
}));
export function speciesById(id) { return SPECIES[id]; }
