export const projectTitle = "Living Cultures";

export const projectOneLine =
  "Clay is the oldest memory we have, the microchip the newest. This project places living cultures between them and listens to how they communicate.";

export const whatItIs =
  "The installation is a network of ceramic cells. Each cell has its own small brain, and the cells communicate with one another through light and sound, so the whole network behaves as one living system with no central control. Nothing moves. The communication is the life of the piece. In a first stage the network is triggered by a human touch, and the research is into how that communication spreads and how to make it perceptible. In a second stage living bacteria take that role. They live inside unfired clay, and the signals they give off become what the network reads and translates into light and sound.";

export const networkOfCells =
  "The piece is not one machine but a network of ceramic cells. Touch one cell and the signal passes to its neighbours through light and sound; the whole network answers and re-settles. The cells stay where they are. They do not move, they communicate, the way living cells pass signals between one another, which is why the thinking sits with membrane computing, the study of how cells exchange information.";

export const twoStep = [
  "Phase 1. How communication works, with Nuria Gómez Blas at LABoral. This stage runs on human intelligence. A visitor touches one cell, it answers in light and sound and passes the signal to its neighbours, and a pattern ripples across the network and settles. The visitor is in a conversation with the cells. The research is into how that conversation works: how a signal travels and falls into step across many simple cells with no central control, what makes the collective read as one living thing rather than noise, and how to tune the light and sound so the whole network feels alive. Nuria's membrane computing, the study of how cells pass and transform signals, is the lens for this. On its own it is already a complete, exhibitable piece, where the communication itself is the work, and it proves the core before any living culture is involved.",
  "Phase 2. Biological intelligence, with a wet lab partner still to be decided. Now the signal comes from life rather than from a human hand. The clay is left unfired so bacteria can live inside the raw, porous vessel. While they live, the network records everything: the signals the cultures give off and all the communication that passes across the cells, kept as a data set inside each cell and written onto the vessel in glaze. The organisms do not speak. They sense, react, live and, in time, die, and the installation translates their signals into the light and sound of the network.",
  "Only once the life inside a vessel has ended is it fired and glazed. The firing preserves it, and the glaze becomes a tombstone of the life that happened inside.",
  "So the installation has two times. First it is alive: the cultures living in the raw clay, the network communicating, the whole system slowly winding down as the colonies die. Then it is memorial: once the life has ended and the vessels are fired, the network replays what happened from its memory, the data held in each cell and the record in the glaze. The dead, fired vessels re-perform the life they once held.",
  "The hinge. The second stage runs on the same network and most of the same hardware. Only the source of the signal changes, from human intelligence to the life in the clay. The same body, a deeper source.",
];

export const whatItAsks =
  "The work treats each vessel as a small ecology and tries to make its interdependence perceptible. It is about how clay, living culture and the microchip sense, react and connect, not about replacing the computer. The real work is the translation, turning faint living signals into something a person can see and hear.";

export const aboutTitle = "Ward the Monk";

export const aboutParagraphs = [
  "Ward De Muynck works where the oldest material meets the newest, clay and the microchip. The name is half a joke, since De Muynck is old Flemish for \"the monk,\" and the practice has something of a workshop cell about it. He holds a Master of Fine Arts and has spent two decades as a product and interaction designer, and he builds the work himself: the ceramics, the electronics, the code and the sound.",
  "Those two decades matter to the art. As a designer he has made complex technical systems usable, from a global steel manufacturing platform for ArcelorMittal to a manufacturing system across more than thirty Electrolux sites, AI and machine-learning tools at Robovision, and interfaces for healthcare and for decentralised finance. It is the habit of taking something tangled and making it legible, which is exactly what this project asks of him when it turns living signals into light and sound.",
  "His artistic ground runs under the design career: a Master of Fine Arts at KASK in Ghent, a mixed-media background, and installations that join generative code, spatial sound and sensing electronics. Recent and ongoing work includes the Singing Bowls, ceramics that read their own craquelure as a score, and earlier pieces such as the graduation installation shown at Huis van de Toekomst.",
];

export const aboutBio = aboutParagraphs[0];

export type PublicLink = { label: string; href: string };

export type PublicPerson = {
  name: string;
  links: PublicLink[];
  text: string;
};

export const collectiveIntro =
  "The work leans on a network of people, each strong where Ward is not:";

export const collective: PublicPerson[] = [
  {
    name: "Fons De Muynck",
    links: [{ label: "fonsdemuynck.com", href: "https://fonsdemuynck.com" }],
    text: "art lead and first partner. Based in Pueblo Eden, Uruguay; makes immersive installations investigating the unseen and our relationship with the living world (e.g. Dark Matters). Where Ward drives the technical side, Fons brings the longer artistic practice.",
  },
  {
    name: "Sofie Goethals — SOGO keramiek",
    links: [{ label: "sogokeramiek.com", href: "https://sogokeramiek.com" }],
    text: "glaze chemist in Edegem (cone 6/7 stoneware powder glazes, glaze-chemistry workshops, author of Glashelder over glazuur). Ward has done two workshops with her; a glazing-knowledge resource.",
  },
  {
    name: "Sophie",
    links: [{ label: "keramiekvansophie.be", href: "https://keramiekvansophie.be" }],
    text: "architect and ceramicist in the same Monumentaal Werk programme; a close weekly collaborator who made the first ceramic test for the sound experiment.",
  },
  {
    name: "Dominique Belpaire",
    links: [{ label: "instagram.com/belpairedominique", href: "https://instagram.com/belpairedominique" }],
    text: "Monumentaal Werk teacher; own work starts from the paradox between alienation from and craving for nature, and how perception is shaped by culture.",
  },
  {
    name: "Jan Maelfeyt",
    links: [
      { label: "instagram.com/jan_maelfeyt", href: "https://instagram.com/jan_maelfeyt" },
      { label: "kunstwerkt.be/nl/jan-maelfeyt", href: "https://kunstwerkt.be/nl/jan-maelfeyt" },
    ],
    text: "a fellow maker from the same evening programme and a close technical ally. He repurposes industrial components into installations driven by movement (rotating, vibrating, responsive mechanisms), and works with microcontrollers, steel and large installations.",
  },
  {
    name: "A wider circle",
    links: [],
    text: "people to call on for specific domains: electronics, sound, fabrication and the biology side.",
  },
];

export const places: PublicPerson[] = [
  {
    name: "Kafé Keramiek",
    links: [{ label: "kafekeramiek.be", href: "https://kafekeramiek.be" }],
    text: "the ceramics atelier where Ward did the glazing workshop; run by a longtime friend.",
  },
  {
    name: "Academie Brugge (DKO) · Keramiek",
    links: [
      {
        label: "academiebruggedko.be/ateliers-voor-volwassenen/keramiek",
        href: "https://academiebruggedko.be/ateliers-voor-volwassenen/keramiek",
      },
    ],
    text: "the academy's adult ceramics atelier; a recent field trip there opened new connections.",
  },
  {
    name: "Academie Brugge (DKO) · Monumentaal Atelier",
    links: [
      {
        label: "academiebruggedko.be/ateliers-voor-volwassenen/project-monumentaal-atelier-nieuw/",
        href: "https://academiebruggedko.be/ateliers-voor-volwassenen/project-monumentaal-atelier-nieuw/",
      },
    ],
    text: "the evening programme Ward follows (teacher: Dominique Belpaire).",
  },
  {
    name: "KunstenLab",
    links: [{ label: "kunstenlab.be", href: "https://kunstenlab.be" }],
    text: "the academy's fab lab, housed in a church, run by Philip Serbruyns; Ward's 3D-printing base and the source of the Ultimaker now being converted into a clay printer with the extruder.",
  },
  {
    name: "Mind and Makerspace",
    links: [{ label: "mindandmakerspace.com/open-atelier", href: "https://mindandmakerspace.com/open-atelier" }],
    text: "a Bruges makerspace where Ward also works; home to an older clay printer he is bringing back to life.",
  },
];

export const contactEmail = "warddem@gmail.com";
