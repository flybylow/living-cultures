// All site copy in one place. Edit text here; pages read from it.

export const site = {
  name: "Human Machine",
  artist: "Ward De Muynck",
  role: "Multidisciplinary artist working with clay and code.",
  description:
    "Ceramics, electronics, sound and living cultures: the oldest data container, clay, meets the newest, the microchip.",
};

export type Project = {
  slug: string;
  title: string;
  tags: string;
  line: string;
  status: string;
  image: string;
  pdf?: string;
};

export const projects: Project[] = [
  {
    slug: "wild-cultures",
    title: "Wild Cultures",
    tags: "Clay · microbes · sensors · fire",
    line: "Intelligence without a central brain: wild clay’s microbes may work together through iron, and the fire keeps the record.",
    status: "EHIN 2026 residency application",
    image: "/projects/wild-cultures/footage/board/large/cover-vessel.jpg",
    pdf: "/projects/wild-cultures/wild-cultures-board.pdf",
  },
];

export type Prototype = { name: string; slug: string; text: string; image: string };

export const prototypes: Prototype[] = [
  { name: "Mushroom Mesh", slug: "mushroom-mesh", text: "Nodes firing and passing signals to their neighbours.", image: "/images/mushrooms.png" },
  { name: "Ceramic Swarm", slug: "ceramic-swarm", text: "Tap a cell and the signal ripples across the field.", image: "/images/swarm.png" },
  { name: "Airport Teleport", slug: "airport-teleport", text: "Brussels departures painted by the live temperature of each destination.", image: "/images/airport.png" },
  { name: "Ant Stigmergy", slug: "ant-stigmergy", text: "Ants lay scent trails and the colony finds the path on its own.", image: "/images/ants.png" },
];
