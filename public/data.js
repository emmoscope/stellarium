export const constellations = [
  {
    name: "Ursa Major",
    fr: "Grande Ourse",
    ra: 165, dec: 55,
    history: "Dans la tradition grecque, elle est associée à Callisto, métamorphosée en ourse puis placée dans le ciel.",
    meaning: "Elle évoque une ourse et sert souvent de repère pour localiser l'étoile Polaire.",
    stars: [[-40,-10,3],[-22,-14,2],[-2,-8,3],[18,-16,2],[35,-2,3],[28,18,2],[8,22,3],[18,-16,2]],
    lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,2]]
  },
  {
    name: "Orion",
    fr: "Orion",
    ra: 83, dec: 5,
    history: "Orion est un chasseur des mythologies grecques. Plusieurs récits racontent sa mort et sa place parmi les étoiles.",
    meaning: "Ses trois étoiles centrales forment la ceinture, une silhouette facile à reconnaître.",
    stars: [[-28,-38,3],[20,-34,3],[-8,-8,2],[0,-5,2],[8,-8,2],[-22,35,3],[24,33,3]],
    lines: [[0,2],[2,3],[3,4],[4,1],[2,5],[4,6],[3,5],[3,6]]
  },
  {
    name: "Cassiopeia",
    fr: "Cassiopée",
    ra: 12, dec: 60,
    history: "Cassiopée était une reine mythologique dont la vanité fut punie par les dieux.",
    meaning: "Sa forme en W permet de la repérer dans le ciel nord.",
    stars: [[-45,-5,3],[-20,12,2],[0,-8,3],[23,14,2],[48,-3,3]],
    lines: [[0,1],[1,2],[2,3],[3,4]]
  },
  {
    name: "Cygnus",
    fr: "Cygne",
    ra: 305, dec: 40,
    history: "Plusieurs traditions relient le Cygne à des métamorphoses, notamment celle de Zeus chez les Grecs.",
    meaning: "Le dessin de la Croix du Nord longe la Voie lactée.",
    stars: [[0,-52,3],[0,-15,3],[0,42,3],[-42,2,2],[42,-2,2]],
    lines: [[0,1],[1,2],[1,3],[1,4]]
  },
  {
    name: "Leo",
    fr: "Lion",
    ra: 155, dec: 15,
    history: "Dans le récit grec, le lion de Némée était invulnérable et vaincu par Héraclès.",
    meaning: "Il représente un lion dont le corps forme un trapèze et une faucille.",
    stars: [[-38,-25,3],[-15,-34,2],[5,-25,2],[28,-18,3],[38,18,2],[12,30,2],[-20,22,2]],
    lines: [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[2,5]]
  },
  {
    name: "Crux",
    fr: "Croix du Sud",
    ra: 186, dec: -60,
    history: "Importante dans l'hémisphère sud, elle apparaît sur plusieurs drapeaux et a guidé les navigateurs.",
    meaning: "Une petite croix distinctive utilisée comme repère directionnel.",
    stars: [[0,-42,3],[0,38,3],[-28,0,2],[28,5,2],[0,-5,2]],
    lines: [[0,4],[4,1],[2,3]]
  }
];
