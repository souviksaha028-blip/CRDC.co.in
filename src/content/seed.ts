/**
 * Starting content for CRDC.
 * The site shows this until the database is connected. `npm run seed` copies it into Supabase,
 * after which everything is edited from /admin. Facts come from Souvik Saha's CV and 2026 portfolio.
 */

import { NAV } from "../lib/nav";

export type Img = { url: string; alt: string; caption?: string };
const w = (slug: string, alt: string, caption?: string): Img => ({ url: `/media/works/${slug}.webp`, alt, caption });
const st = (slug: string, alt: string, caption?: string): Img => ({ url: `/media/studio/${slug}.webp`, alt, caption });

export const settings = {
  name: "CRDC",
  tagline: "An institution for art, material, research and perception",
  email: "souviksaha028@gmail.com",
  phone: "+91 75587 02489",
  location: "Memari, Purba Bardhaman, West Bengal, India",
  social: [] as { label: string; url: string }[],
  announcement: "",
  founder_portrait: "",
  // Heading typeface: "kutila" (CRDC calligraphic) or "tiro" (classical serif). Admin → Settings.
  heading_font: "kutila",
  // Main menu. Admin → Settings → Navigation.
  nav: NAV,
  epigraphs: [
    "Perception operates as agreement, not truth; meaning appears through disappearance.",
    "Nothing is being destroyed — only the illusion of what we thought we knew.",
    "Matter remembers what form forgets.",
  ],
  // Brand colours. Change in Admin → Settings; the whole site follows.
  theme: { night: "#0f1530", ultra: "#26358f", ivory: "#f3eee3", marble: "#fbfaf7", parchment: "#e7ddc7", gold: "#a8894f" } as Record<string, string>,
  seo: {
    title: "CRDC: art, material, research and perception",
    description: "CRDC is an institution for art, material research and perception founded by artist and researcher Souvik Saha in West Bengal. Consultancy, original artworks, commissions, custom materials and an open research archive.",
  },
};

export const epigraphs = settings.epigraphs;

// ---------------------------------------------------------------- Institution
export const history = [
  { year: null, date_label: "The dream", kind: "memory", title: "A father's wish for something lasting",
    body_html: "<p>CRDC begins with Subhas Saha. He hoped one day to build an organisation that would do something meaningful and substantial, something that would outlast the work of one person. He did not live to see it. CRDC is his son's attempt to give that wish a form.</p>", image_url: null },
  { year: null, date_label: "Childhood", kind: "memory", title: "Chitrankan and Amit Dey",
    body_html: "<p>Drawing began at Chitrankan, a small art school in Memari, under the teacher Amit Dey. It was there that looking closely became a discipline, and where the first idea of art as a shared practice, handed from teacher to student, took root.</p>", image_url: null },
  { year: 2011, date_label: "2011", kind: "milestone", title: "First recognition",
    body_html: "<p>First Prize at the Bardhaman District level, West Bengal, followed in 2012 by the second award of the All Bengal Teachers Association.</p>", image_url: null },
  { year: 2017, date_label: "2017", kind: "milestone", title: "To Sir J.J. School of Art, Mumbai",
    body_html: "<p>Ranked first in India in the MH-AAC-CET, Souvik Saha left rural Bengal to study painting at Sir J.J. School of Art. His mother, Namita Saha, kept the family going by running a small grocery shop in the village; he paid his way by tutoring school students.</p>", image_url: null },
  { year: 2019, date_label: "June 2019", kind: "milestone", title: "Sunrise of Chitrankan",
    body_html: "<p>An exhibition at Memari Library brought the work of Chitrankan's students back to the town where it began.</p>", image_url: null },
  { year: 2020, date_label: "2020–2022", kind: "memory", title: "Loss, and a two-year pause",
    body_html: "<p>Subhas Saha died during the COVID-19 pandemic. Studies stopped for two years. The idea of CRDC grew out of this period: a way of continuing what he had hoped for, rather than closing it.</p>", image_url: null },
  { year: 2023, date_label: "2023", kind: "milestone", title: "Graduation and the Mayo Memorial Award",
    body_html: "<p>BFA in Painting, first division, from Sir J.J. School of Art, with the Mayo Memorial Award, and a workshop at the Government College of Art, Aurangabad.</p>", image_url: null },
  { year: 2024, date_label: "2024", kind: "development", title: "Fellowship and the marble research",
    body_html: "<p>A teaching fellowship returned Souvik Saha to Sir J.J. School of Art as an assistant professor, researching surface pigments and dyes, long-term colour behaviour in stone, and the relationship of light, shadow and perception. The marble relief works of 2024 come out of this research.</p>", image_url: "/media/works/towards-falls-hope.webp" },
  { year: 2026, date_label: "2026", kind: "development", title: "CRDC opens to the public",
    body_html: "<p>CRDC opens its archive, laboratory notes, consultancy and collection online: an institution built around the continuity of knowledge, material understanding and creative independence.</p>", image_url: null },
];

export const aboutBlocks = {
  mission: "To study how materials carry meaning, to make work that tests what we think we see, and to share that knowledge openly with artists, researchers, students, collectors and conservators.",
  vision: "A lasting, independent institution where art and science, tradition and experiment, conservation and transformation are practised side by side, and where what is learned is documented for those who come after.",
  philosophy: [
    ["Art and science", "Pigment chemistry, optics and stone are studied with the same patience as composition and gesture."],
    ["Material and perception", "What we see is an agreement between light, surface and eye. The work examines where that agreement breaks."],
    ["Creation and destruction", "Decay, erosion and etching are treated as active states, not endings."],
    ["Conservation and transformation", "Knowing how things age is the basis both for preserving them and for changing them deliberately."],
    ["Traditional and contemporary", "Old scripts, earth pigments and inherited craft meet laboratory method and new materials."],
    ["Nature and understanding", "Natural processes are partners in the work: pigments migrate, surfaces erode, marble yields layer by layer."],
  ] as [string, string][],
  objectives: [
    "A public material encyclopedia of pigments, dyes and stone treatments, tested in the CRDC laboratory.",
    "A research archive in which hypotheses, preliminary observations and verified findings are clearly marked.",
    "Workshops and mentorship for students from small towns and villages, in the spirit of Chitrankan.",
    "Residencies and joint research with art schools, universities, museums and conservators.",
    "Membership for students, researchers and professionals, with lectures and publications.",
  ],
};

// ---------------------------------------------------------------- Founder
export const founder = {
  name: "Souvik Saha",
  born: "b. 1998, Memari, West Bengal",
  portrait: null as string | null,
  roles: "Visual artist, painter, researcher and material experimenter",
  statement: "My practice follows decay, transformation and material reaction as active states rather than endings. Through deconstruction and reconstruction, I observe how matter records pressure, atmosphere and time. Natural processes become partners to controlled artistic processes: pigments migrate, surfaces erode, marble yields layer by layer. Impermanence is not absence, but a condition in which memory, destruction and creation continuously exchange form.",
  bio: [
    "Souvik Saha is an Indian visual artist, painter, researcher and material experimenter from West Bengal. He spent his early life in rural Bengal before moving to Mumbai to study painting at Sir J.J. School of Art, where he completed his Bachelor of Fine Arts.",
    "He is the son of Namita Saha and the late Subhas Saha. Coming from a modest background, he supported his education by working as a home tutor while his mother ran a small grocery shop in their village. After graduating, he returned to Sir J.J. School of Art on a fellowship, working as an assistant professor while researching surface pigments, dyes, long-term colour behaviour in stone, and the relationships between light, shadow and perception.",
    "His practice joins academic and realistic drawing with experiments in materiality, colour, surface and transformation. His ongoing research combines chemical processes, optical theory and sculptural intervention, examining deconstruction, accelerated ageing and the instability between appearance and physical reality through self-developed colouring systems and experimental etching methods.",
  ],
  areas: ["Painting", "Sculpture", "Marble experimentation", "Natural pigments and dyes", "Material research", "Art restoration and conservation", "Drawing and anatomy", "Visual perception", "Experimental surface techniques", "Art education", "Interdisciplinary research"],
};

export const cv = [
  { section: "position", year: "2024", title: "Assistant Professor (Fellowship) and Researcher, Surface Pigments and Dyes", place: "Sir J.J. School of Art, Mumbai", detail: "Material research on pigment chemistry, marble staining systems, long-term colour behaviour in stone and light–shadow interactions. Assisted studio teaching and supervised experimental surface processes." },
  { section: "position", year: "Ongoing", title: "Independent Artist and Material Researcher", place: "India", detail: "Self-initiated projects on marble etching, deconstruction, light absorption, colour inversion systems and accelerated ageing through chemical and optical experiment." },
  { section: "position", year: "Freelance", title: "Artwork Restorer", place: "India", detail: "Conservation and surface repair of artworks and architectural elements: ageing, pigment stability and material preservation." },
  { section: "position", year: "", title: "Travel and Trekking Guide", place: "India", detail: "Cultural and nature tours through regional history, landscapes and heritage sites; trekking groups through natural terrain." },
  { section: "position", year: "", title: "Home Tutor", place: "Mumbai", detail: "Tutored school students to support his studies while continuing studio practice." },
  { section: "education", year: "2017–2023", title: "Bachelor of Fine Arts, Painting (first division)", place: "Sir J.J. School of Art, University of Mumbai", detail: "Including a two-year break after the death of his father during COVID-19." },
  { section: "exhibition", year: "2025", title: "CIMA Award Show", place: "CIMA Art Gallery and Taj Bengal, Kolkata", detail: "" },
  { section: "exhibition", year: "2023", title: "Director of Art, Maharashtra: camp and exhibition", place: "Government College of Art, Chhatrapati Sambhajinagar (Aurangabad)", detail: "" },
  { section: "exhibition", year: "2019, 2020, 2023", title: "Sir J.J. School of Art Annual Exhibition", place: "Mumbai", detail: "" },
  { section: "exhibition", year: "2020", title: "Bombay Art Society", place: "Jehangir Art Gallery, Mumbai", detail: "" },
  { section: "exhibition", year: "2019", title: "Sunrise of Chitrankan", place: "Memari Library, West Bengal", detail: "" },
  { section: "exhibition", year: "2015", title: "Samar Mukhopadhyay Annual Exhibition", place: "Bardhaman Hospital, West Bengal", detail: "" },
  { section: "award", year: "2024", title: "Fellowship, Sir J.J. School of Art", place: "", detail: "" },
  { section: "award", year: "2023", title: "Mayo Memorial Award", place: "Sir J.J. School of Art", detail: "" },
  { section: "award", year: "2020", title: "Late Prof. Mahendrabhai Kadia Award", place: "Sponsored by Darshana and Panthini Kadia", detail: "" },
  { section: "award", year: "2018", title: "Lord Hardinge Award", place: "Sir J.J. School of Art", detail: "" },
  { section: "award", year: "2017", title: "MH-AAC-CET, All-India Rank 1", place: "", detail: "" },
  { section: "award", year: "2012", title: "All Bengal Teachers Association, Second Award", place: "", detail: "" },
  { section: "award", year: "2011", title: "Bardhaman District, First Prize", place: "West Bengal", detail: "" },
  { section: "workshop", year: "2023", title: "Workshop", place: "Government School of Art, Aurangabad", detail: "" },
];

// ---------------------------------------------------------------- Consultancy
export const serviceCategories = [
  { slug: "painting", name: "Painting", intro: "From first concept to a resolved, professional body of work." },
  { slug: "drawing", name: "Drawing", intro: "Academic rigour, anatomy and the discipline of seeing." },
  { slug: "sculpture", name: "Sculpture", intro: "Form, structure and stone, from maquette to installation." },
  { slug: "material-research", name: "Material research", intro: "Pigments, dyes, marble colouring and experimental surfaces." },
  { slug: "conservation", name: "Conservation and restoration", intro: "Assessment and planning. Physical restoration is quoted separately." },
  { slug: "career", name: "Art career and portfolio", intro: "Applications, portfolios and a sustainable professional practice." },
  { slug: "research", name: "Research and concept", intro: "Philosophy, frameworks and interdisciplinary method." },
];

type Svc = { category: string; slug: string; name: string; summary: string; topics: string[]; audience: string; duration_min: number; modes: string[]; price_inr: number; requires_quote?: boolean };
export const services: Svc[] = [
  { category: "painting", slug: "painting-development", name: "Painting development session", summary: "A working session on your paintings: concept, composition, colour and technique, ending with a written plan for the next stage of the work.", topics: ["Concept development", "Composition", "Colour theory", "Painting techniques", "Material selection", "Professional artwork development"], audience: "Painters at any stage, art students, hobbyists building a serious practice", duration_min: 60, modes: ["online", "in_person"], price_inr: 2500 },
  { category: "painting", slug: "colour-theory-intensive", name: "Colour and surface intensive", summary: "Palette, temperature, glazing and surface building, worked through on your own paintings and materials.", topics: ["Colour theory", "Pigment behaviour", "Glazing and layering", "Surface building"], audience: "Painters who want control of colour and surface", duration_min: 90, modes: ["online", "in_person"], price_inr: 3500 },
  { category: "drawing", slug: "academic-drawing", name: "Academic drawing and anatomy", summary: "Structured guidance in academic drawing: proportion, anatomy, perspective and observation, with exercises set between sessions.", topics: ["Academic drawing", "Human anatomy", "Figure drawing", "Perspective", "Observation and perception", "Advanced techniques"], audience: "Art school applicants, students, illustrators", duration_min: 60, modes: ["online", "in_person"], price_inr: 2000 },
  { category: "sculpture", slug: "sculpture-consultation", name: "Sculpture and marble consultation", summary: "Developing a sculptural idea: material choice, structure, marble working and how to move from drawing to three dimensions.", topics: ["Concept development", "Material selection", "Structural planning", "Marble sculpture", "Relief and installation", "3D visualisation"], audience: "Sculptors, installation artists, architects and designers", duration_min: 90, modes: ["online", "in_person"], price_inr: 4000 },
  { category: "material-research", slug: "material-consultation", name: "Material research consultation", summary: "Expert advice on natural and mineral pigments, dyes, marble colouring, surface treatments and whether materials will work together over time.", topics: ["Natural pigments", "Mineral pigments", "Dyes", "Marble colouring", "Surface treatments", "Experimental materials", "Material compatibility"], audience: "Artists, designers, craftspeople, conservators and studios", duration_min: 60, modes: ["online", "in_person"], price_inr: 3500 },
  { category: "conservation", slug: "condition-assessment", name: "Artwork condition assessment", summary: "An examination of an artwork's condition, materials and deterioration, with a written assessment and options for conservation. This is advice only; any physical restoration is agreed and quoted separately.", topics: ["Condition assessment", "Material identification", "Surface deterioration", "Conservation approaches", "Restoration planning", "Technical consultation"], audience: "Collectors, families with heirloom works, galleries, institutions", duration_min: 60, modes: ["online", "in_person"], price_inr: 4000 },
  { category: "career", slug: "portfolio-review", name: "Portfolio and application review", summary: "A frank review of your portfolio, statement or application, with edits and a clear list of what to change before you submit.", topics: ["Art school preparation", "Portfolio development", "Residency applications", "Research proposals", "Artist statements", "Professional development"], audience: "Applicants to art schools, residencies, grants and fellowships", duration_min: 60, modes: ["online"], price_inr: 2000 },
  { category: "research", slug: "research-mentoring", name: "Research and concept mentoring", summary: "For artists and researchers developing a conceptual framework or an interdisciplinary project, from question to method.", topics: ["Philosophical development", "Artistic research", "Interdisciplinary projects", "Conceptual frameworks", "Experimental approaches"], audience: "Postgraduate students, practising artists, researchers", duration_min: 90, modes: ["online", "in_person"], price_inr: 4000 },
];

export const bookingDefaults = {
  timezone: "Asia/Kolkata", min_notice_hours: 24, horizon_days: 45, buffer_min: 15, max_per_day: 4, slot_step_min: 30, hold_minutes: 15,
  cancellation_policy: "Reschedule or cancel free of charge up to 48 hours before your session. Within 48 hours, the fee can be moved to another date once. No-shows are not refunded.",
  in_person_address: "CRDC studio, Memari, Purba Bardhaman, West Bengal. Exact address sent with your confirmation.",
};
export const availabilityRules = [2, 3, 4, 5, 6].flatMap((d) => [
  { weekday: d, start_time: "10:30", end_time: "13:30" },
  { weekday: d, start_time: "15:00", end_time: "19:00" },
]);

// ---------------------------------------------------------------- Artworks
type Art = { slug: string; title: string; year: number | null; series: string; category: string; medium: string; dimensions: string; description: string; images: Img[]; featured?: boolean; status?: string; in_shop?: boolean };
export const artworks: Art[] = [
  { slug: "strata-of-becoming", title: "Strata of Becoming", year: 2024, series: "The Marble", category: "marble", medium: "Mixed media on marble", dimensions: "24 × 34 in", description: "Etched and stained marble in which an architectural fragment, spirals and a hanging column appear and dissolve through layered colour.", images: [w("strata-of-becoming", "Strata of Becoming, mixed media on marble, a pale relief panel with ochre column and grey-green stains")], featured: true },
  { slug: "towards-falls-hope", title: "Towards Falls Hope", year: 2024, series: "The Marble", category: "marble", medium: "Gemstone ink on marble", dimensions: "25 × 23 in", description: "Rose and white marble eroded into overlapping planes, set within a dark stone border.", images: [w("towards-falls-hope", "Towards Falls Hope, gemstone ink on marble, rose and white eroded planes in a dark stone border")], featured: true },
  { slug: "elegance-of-decking-i", title: "Elegance of Decking I", year: 2024, series: "The Marble", category: "marble", medium: "Gemstone ink on marble", dimensions: "32 × 22 in", description: "A pale green field eaten through by erosion, framed by columns like the remains of a palace.", images: [w("elegance-of-decking-i", "Elegance of Decking I, green and white marble relief with eroded hollows")], featured: true },
  { slug: "elegance-of-decking-ii", title: "Elegance of Decking II", year: 2024, series: "The Marble", category: "marble", medium: "Gemstone ink on marble", dimensions: "21 × 32 in", description: "Abandoned palace architecture appears through erosion and relief. Gemstone ink settles into marble's resilient, broken topography.", images: [w("elegance-of-decking-ii", "Elegance of Decking II, vertical marble relief in rust, violet and green")] },
  { slug: "untitled-framed-marble", title: "Untitled", year: 2024, series: "The Marble", category: "marble", medium: "Mixed media on marble", dimensions: "24 × 34 in", description: "Pierced marble lit from above in a wooden case: a landscape of hollows and fine cross-hatched etching.", images: [w("untitled-framed", "Untitled marble relief in a wooden case, pierced surface lit from above")] },
  { slug: "untitled-dark-marble", title: "Untitled", year: 2024, series: "The Marble", category: "marble", medium: "Mixed media on marble", dimensions: "24 × 34 in", description: "A narrow luminous passage of veined stone opening out of a dark, burnt border.", images: [w("untitled-marble", "Untitled vertical marble with a luminous veined centre and dark border")] },
  { slug: "recreation", title: "Recreation", year: 2024, series: "The Marble", category: "experimental", medium: "Mixed media on marble", dimensions: "", description: "Inscription, framed relief and an encased panel of turquoise rods: an object between tablet, instrument and archive.", images: [w("recreation", "Recreation, marble tablet with inscribed band and encased turquoise rods")] },
  { slug: "marble-column", title: "Untitled (column)", year: null, series: "The Marble", category: "sculpture", medium: "Marble", dimensions: "", description: "A standing marble column on a travertine plinth, its surface layered from grey stone through ochre to turquoise, pierced and eroded in bands.", images: [w("stratum-column", "Standing marble column with eroded bands from grey through ochre to turquoise, on a travertine plinth")] },
  { slug: "gram-bangla", title: "Gram Bangla", year: 2024, series: "Decay", category: "painting", medium: "Natural pigment on banana leaf", dimensions: "12 × 18 in", description: "Rural Bengal emerges through muted greens, browns and yellows. Fragmentation, layering and a weathered surface turn landscape into a meditation on impermanence.", images: [w("gram-bangla", "Gram Bangla, natural pigment on banana leaf, a green village landscape in a wooden frame")], featured: true },
  { slug: "under-the-fossil", title: "Under the Fossil", year: 2024, series: "Paper Mash", category: "painting", medium: "Mixed media on canvas", dimensions: "24 × 18 in", description: "Fibres, sediment and half-buried marks shift the material language away from marble toward a softer archive of pressure and time.", images: [w("under-the-fossil", "Under the Fossil, layered mixed media in pale green, rose and umber with a band of blue")] },
  { slug: "green-after-rain", title: "Green After Rain", year: 2024, series: "Canvas", category: "painting", medium: "Acrylic on canvas", dimensions: "18 × 24 in", description: "Torn strips of deep green float above a rust-stained field like strata after a storm.", images: [w("green-after-rain", "Green After Rain, acrylic on canvas, torn green strips over a dark rust field")] },
  { slug: "ruin", title: "Ruin", year: 2021, series: "Archive", category: "experimental", medium: "Pigment and paper mash", dimensions: "30 × 18 in", description: "An early work in which burnt openings and faded architectural marks anticipate the later marble reliefs.", images: [w("ruin", "Ruin, pigment and paper mash with burnt openings")], in_shop: false },
  { slug: "leaf-map-on-lal-mati", title: "Leaf Map on Lal Mati", year: 2019, series: "Archive", category: "painting", medium: "Watercolour on paper", dimensions: "36 × 52 in", description: "Red earth, yellow and white mapped like a weathered leaf or a fragment of a wall painting.", images: [w("leaf-map-on-lal-mati", "Leaf Map on Lal Mati, watercolour in red earth and yellow")], in_shop: false },
];

export const galleryExtras = [
  { title: "Marble relief, detail", category: "process", caption: "Etched horizons and hollows in stained marble.", media_url: "/media/studio/detail-relief-horizon.webp" },
  { title: "Marble relief, detail", category: "process", caption: "Diagonal strata after etching.", media_url: "/media/studio/detail-diagonal.webp" },
  { title: "Marble relief, detail", category: "process", caption: "A stained pillar between eroded fields.", media_url: "/media/studio/detail-pillar.webp" },
  { title: "Marble relief, detail", category: "process", caption: "Hollows opened by controlled erosion.", media_url: "/media/studio/detail-hollows.webp" },
  { title: "Marble relief, detail", category: "process", caption: "Lattice edge of an etched panel.", media_url: "/media/studio/detail-panorama.webp" },
  { title: "Figure studies", category: "drawing", caption: "Line drawing of interlocking figures.", media_url: "/media/works/drawing-frieze.webp" },
  { title: "Relief study", category: "drawing", caption: "Drawing for a marble relief: wheel, foliage and cloud forms.", media_url: "/media/works/marble-ornament.webp" },
];

// ---------------------------------------------------------------- Research
type Research = { slug: string; title: string; subject: string; abstract: string; question: string; background: string; methodology: string; materials: string; observations: string; future: string; evidence: "hypothesis" | "preliminary" | "verified"; image?: string };
export const research: Research[] = [
  { slug: "absorbed-and-reflected-colour", title: "Absorbed colour and reflected colour", subject: "Light and colour",
    abstract: "The colour we name on an object is the light it sends back. The light it takes in, and how that light behaves inside the material, is a different experience. This project looks for ways to make the absorbed part visible.",
    question: "Can a surface be built so that the experience of light within the material differs, perceptibly, from the colour it reflects?",
    background: "Translucent stones such as marble scatter light below their surface. Pigments and dyes that penetrate stone sit inside this scattering volume rather than on top of it, so their appearance depends on depth, grain and illumination.",
    methodology: "Paired marble samples coloured with surface pigments and with penetrating dyes; observation under raking, transmitted and diffuse light; photographic records at fixed exposure.",
    materials: "White marble, gemstone inks, natural and mineral pigments, penetrating dyes",
    observations: "Penetrating colour reads differently as the angle of light changes, while surface colour stays comparatively constant. These are studio observations, not yet measured.",
    future: "Spectral measurement with a partner laboratory; a reference set of samples for the material encyclopedia.", evidence: "preliminary", image: "/media/studio/detail-diagonal.webp" },
  { slug: "shadow-as-history-of-light", title: "Shadow as a history of light", subject: "Light, shadow and materiality",
    abstract: "A proposal to treat shadow not as absence but as a physical structure that carries the history of light, while present light exists outside it.",
    question: "What changes in making and viewing if relief is designed around the shadows it holds rather than the surfaces that catch light?",
    background: "Relief carving has always been designed for light. The marble works of 2024 began to treat the hollows themselves as the subject.",
    methodology: "Relief studies documented under moving light; drawings that record shadow shapes over a day.",
    materials: "Marble relief, etching, photographic documentation",
    observations: "This is a philosophical and artistic hypothesis guiding the work. It makes no physical claim about light.",
    future: "An exhibition in which works are shown under slowly changing light.", evidence: "hypothesis", image: "/media/studio/detail-hollows.webp" },
  { slug: "marble-staining-systems", title: "Marble staining systems and long-term colour behaviour", subject: "Stone and pigment chemistry",
    abstract: "Research begun during the fellowship at Sir J.J. School of Art into how colour enters, moves through and changes in marble over time.",
    question: "Which colouring systems give controllable penetration in marble, and how stable are they over time?",
    background: "Staining marble is an old practice, but there is little accessible documentation for artists on how different colourants behave in stone over years.",
    methodology: "Test tiles coloured with different systems, recorded at intervals; comparison of penetration depth on cut sections.",
    materials: "Marble tiles, dyes, gemstone inks, mineral pigments, sealants",
    observations: "Results so far are from studio tests and are recorded as preliminary.",
    future: "Long-term exposure tests and a public table of results.", evidence: "preliminary", image: "/media/works/elegance-of-decking-i.webp" },
  { slug: "controlled-decay", title: "Controlled decay and accelerated ageing", subject: "Material transformation",
    abstract: "Decay reveals successive stages of change shaped by atmosphere and environment. The work documents natural reactions through observation, then recreates their conditions in the studio without erasing chance.",
    question: "How can natural processes of erosion be reproduced in the studio while still leaving room for chance?",
    background: "Marble begins as a symbol of permanence. Processed layer by layer with chemicals and carving, its controlled destruction produces forms that resemble natural breakdown.",
    methodology: "Experimental etching of marble in stages; comparison with weathered stone observed at heritage sites.",
    materials: "Marble, etching agents, carving tools, pigments",
    observations: "Etching produces textures close to natural weathering. Etching agents are hazardous and are used only with protective equipment.",
    future: "A documented etching protocol for teaching, with safety guidance.", evidence: "preliminary", image: "/media/studio/detail-relief-horizon.webp" },
  { slug: "natural-pigment-on-banana-leaf", title: "Natural pigment on banana leaf", subject: "Natural pigments and supports",
    abstract: "Painting with natural pigments on dried banana leaf, a fragile support that continues to change after the work is finished.",
    question: "How do natural pigments and a living plant support age together, and can that ageing be part of the work?",
    background: "Gram Bangla (2024) was painted on banana leaf. The support's colour and texture shift with humidity and time.",
    methodology: "Observation of finished works and test pieces; records of colour change.",
    materials: "Banana leaf, natural pigments, binders",
    observations: "Too early for conclusions.",
    future: "Guidance for collectors on display and care.", evidence: "hypothesis", image: "/media/works/gram-bangla.webp" },
];

export const encyclopedia = [
  { slug: "marble", name: "Marble", family: "Stone", origin: "Metamorphic rock of recrystallised calcite or dolomite", properties: "Translucent near the surface; scatters light below the surface; sensitive to acids, which dissolve calcite.", safety: "Dust from cutting and grinding should not be inhaled; use wet methods and a mask." },
  { slug: "gemstone-ink", name: "Gemstone ink", family: "Colourant", origin: "Ink coloured with finely ground mineral or gemstone material", properties: "Used in the 2024 marble series. Behaviour in stone is under study at CRDC.", safety: "Follow the supplier's safety data." },
  { slug: "lal-mati", name: "Lal mati (red earth)", family: "Earth pigment", origin: "Iron-rich laterite soils of eastern India", properties: "Warm red to brown; iron oxide pigments are generally very lightfast.", safety: "Low hazard as a pigment; avoid breathing fine dust." },
  { slug: "banana-leaf", name: "Banana leaf", family: "Support", origin: "Dried leaf of Musa species", properties: "Fibrous, flexible and hygroscopic; changes colour and shape with humidity.", safety: "None known." },
  { slug: "paper-mash", name: "Paper mash", family: "Support / medium", origin: "Pulped paper with binder", properties: "Builds relief and fibrous surfaces; sensitive to moisture.", safety: "None known; keep away from mould-prone conditions." },
  { slug: "natural-indigo", name: "Indigo", family: "Organic dye", origin: "Indigofera tinctoria and related plants", properties: "Deep blue vat dye; colour develops by oxidation.", safety: "Vat chemistry can be caustic; wear gloves." },
];

export const concepts = [
  { slug: "perception-as-agreement", title: "Perception as agreement", epigraph: "Perception operates as agreement, not truth; meaning appears through disappearance.",
    body_html: "<p>What we call seeing is a settlement between light, a surface and the eye, renewed every moment. It is reliable enough to live by, but it is not the same as what is there. The marble works test that settlement: colour that sits inside stone instead of on it, relief that changes as the light moves, surfaces that look ancient and were made last year.</p><p>When part of an image disappears, through erosion, through shadow, through time, we do not see less. We begin to see how much we were supplying ourselves.</p>", image_url: "/media/works/strata-of-becoming.webp" },
  { slug: "nothing-is-destroyed", title: "Nothing is destroyed", epigraph: "Nothing is being destroyed — only the illusion of what we thought we knew.",
    body_html: "<p>Decay, in essence, is not just a loss but a form of transformation. Every removed layer proposes another form. Restoration and breakdown coexist, allowing solidity to return as vulnerability, and damage as rebirth.</p>", image_url: "/media/works/towards-falls-hope.webp" },
  { slug: "matter-remembers", title: "Material memory", epigraph: "Matter remembers what form forgets.",
    body_html: "<p>A stone records pressure, a leaf records weather, a pigment records the hand that ground it. The work tries to let that record show, so that a surface becomes an archive rather than a skin.</p>", image_url: "/media/studio/detail-pillar.webp" },
  { slug: "light-and-shadow", title: "Light and shadow", epigraph: "The shadow carries the history of light; present light exists outside it.",
    body_html: "<p>A proposal, not a law of physics: to treat the shadow as a structure that holds where light has been, and to carve for the hollow rather than the highlight.</p>", image_url: "/media/studio/detail-hollows.webp" },
  { slug: "absorption-and-reflection", title: "Absorption and reflection", epigraph: "The visible colour of an object is not the same as the experience of light within its material.",
    body_html: "<p>We name objects by the light they return. The light they keep, and what it does inside them, goes unnamed. CRDC's laboratory work begins here.</p>", image_url: "/media/studio/detail-diagonal.webp" },
  { slug: "past-and-present", title: "A dialogue between past and present", epigraph: "Not nostalgia, but a bridge.",
    body_html: "<p>Fading architecture, traditional art, old scripts, craftsmanship and spiritual essence carry forms of cultural memory that resist disappearance. Modern uniformity can flatten this depth into convenience. The work restores lost aesthetics through material fragments and contemporary design.</p>", image_url: "/media/works/under-the-fossil.webp" },
];

// ---------------------------------------------------------------- Journal
export const posts = [
  { slug: "matter-remembers-what-form-forgets", title: "Matter remembers what form forgets", category: "Reflections", tags: ["practice", "decay"], publish_at: "2026-01-12",
    excerpt: "Why the studio treats decay, transformation and material reaction as active states rather than endings.",
    body_html: "<p>My practice follows decay, transformation and material reaction as active states rather than endings. Through deconstruction and reconstruction, I observe how matter records pressure, atmosphere and time.</p><p>Natural processes become partners to controlled artistic processes: pigments migrate, surfaces erode, marble yields layer by layer. Impermanence is not absence, but a condition in which memory, destruction and creation continuously exchange form.</p>", cover_url: "/media/studio/detail-relief-horizon.webp" },
  { slug: "decay-is-transformation", title: "Decay, in essence, is not just a loss", category: "Research notes", tags: ["marble", "etching"], publish_at: "2026-01-26",
    excerpt: "Notes on the marble relief paintings: controlled destruction as a way of thinking about repair.",
    body_html: "<p>Marble begins as a symbol of permanence. Through chemicals and carving, it is processed layer by layer. This controlled destruction directs material responses that resemble natural breakdown.</p><p>Deconstruction reflects how people reshape, repair, transform and discard objects; every removed layer proposes another form. Restoration and breakdown coexist, allowing solidity to return as vulnerability, and damage as rebirth.</p>", cover_url: "/media/works/elegance-of-decking-i.webp" },
  { slug: "a-dialogue-between-past-and-present", title: "A dialogue between past and present", category: "Studio", tags: ["paper mash", "memory"], publish_at: "2026-02-09",
    excerpt: "On the Paper Mash works and the cultural memory carried by old scripts and fading architecture.",
    body_html: "<p>Fading architecture, traditional art, old scripts, craftsmanship and spiritual essence carry forms of cultural memory that resist disappearance. Modern uniformity can flatten this depth into convenience.</p><p>Paper Mash restores lost aesthetics through material fragments and contemporary design: not as nostalgia, but as a bridge between past richness and present simplification.</p>", cover_url: "/media/works/under-the-fossil.webp" },
];

// ---------------------------------------------------------------- Programmes
export const workshops = [
  { slug: "academic-drawing-course", title: "Academic drawing and anatomy", kind: "course", summary: "Proportion, structure and anatomy from observation, for art school applicants and serious beginners.", group_size: "individual or group" },
  { slug: "natural-pigment-workshop", title: "Natural pigment workshop", kind: "workshop", summary: "Collect, prepare and paint with earth and plant pigments, and learn which ones last.", group_size: "group" },
  { slug: "marble-and-surface-lab", title: "Marble and surface laboratory", kind: "workshop", summary: "An introduction to colouring and etching stone safely, for artists and designers.", group_size: "small group" },
  { slug: "painting-workshop", title: "Painting: colour and surface", kind: "workshop", summary: "Colour relationships, layering and surface building in water-based and acrylic media.", group_size: "group" },
  { slug: "sculpture-workshop", title: "Sculpture and relief", kind: "workshop", summary: "From drawing to relief: modelling, carving and the logic of form in three dimensions.", group_size: "small group" },
  { slug: "conservation-awareness", title: "Conservation awareness", kind: "talk", summary: "How artworks age, what damages them, and how to care for a collection at home or in a school.", group_size: "group" },
  { slug: "portfolio-clinic", title: "Portfolio development clinic", kind: "workshop", summary: "Group reviews and planning for applications to art schools, residencies and grants.", group_size: "group" },
  { slug: "research-discussion", title: "Art research discussions", kind: "discussion", summary: "A regular reading and discussion circle on perception, material and artistic research.", group_size: "group" },
];

export const materialCategories = [
  { value: "natural_pigment", label: "Custom natural pigment" },
  { value: "dye", label: "Experimental dye" },
  { value: "marble_colour", label: "Marble colouring material" },
  { value: "surface_prep", label: "Special surface preparation" },
  { value: "formulation", label: "Pigment formulation" },
  { value: "texture", label: "Custom texture" },
  { value: "medium", label: "Experimental art medium" },
  { value: "research", label: "Research-based material development" },
];

export const collaborationKinds = ["Joint research", "Exhibition", "Workshop", "Material experimentation", "Public art project", "Residency", "Educational programme", "Publication", "Institutional partnership"];
export const collaboratorTypes = ["Artist", "Researcher", "Art school", "University", "Museum", "Conservation professional", "Architect", "Designer", "Material scientist", "Cultural organisation", "Independent researcher"];

export const faqs = [
  ["How do consultations work online?", "After payment you receive a confirmation with a video link. Share images of your work in advance using the upload field when you book."],
  ["Can I book from outside India?", "Yes. Times are shown in your own time zone, and Razorpay accepts international cards where enabled."],
  ["Do you restore artworks?", "Condition assessments are consultations. Physical conservation or restoration is quoted separately after assessment, and only where it is appropriate."],
  ["Why are some artwork prices shown on request?", "Some works are priced individually depending on framing, shipping and exhibition commitments. Send an enquiry and you'll receive the price and availability."],
  ["How are commissions priced?", "Every commission is quoted individually after we discuss the idea, size, materials and deadline. A deposit confirms the commission once you accept the quote."],
  ["Are research findings scientifically verified?", "Every research note is labelled as a hypothesis, a preliminary observation or a verified finding. Only verified findings are presented as established."],
];


// ---------------------------------------------------------------- Editable page text (Admin → Page text)
const paras = (a: string[]) => a.map((t) => `<p>${t}</p>`).join("");
export const pageBlocks: { page: string; key: string; title: string; body_html: string; sort: number }[] = [
  { page: "home", key: "hero", sort: 1, title: "An institution for art, material, research and perception", body_html: "" },
  { page: "home", key: "intro", sort: 2, title: "Where material meets meaning", body_html: paras([
    "CRDC studies how stone, pigment, light and time shape what we see, and what we think we know. It is a studio, a laboratory, a consultancy and an archive, founded in West Bengal by the artist and researcher Souvik Saha to continue a dream of his father, the late Subhas Saha.",
    "Artists, researchers, students, collectors and conservators come here to learn, to commission, to experiment and to exchange knowledge. Everything the institution learns is written down and shared.",
  ]) },
  { page: "about", key: "lede", sort: 1, title: "A dream given a form", body_html: "<p>CRDC is not simply a business. It is an evolving institution built around the continuity of knowledge, artistic exploration, material understanding and creative independence.</p>" },
  { page: "about", key: "origin", sort: 2, title: "The origin", body_html: paras([
    "Subhas Saha always wanted to establish an organisation that would accomplish something meaningful and substantial. His wife, Namita Saha, ran a small grocery shop in their village, and their son grew up drawing.",
    "That drawing began at Chitrankan, a childhood art school in Memari, under the teacher Amit Dey. Chitrankan showed that art could be handed on: from a teacher to a room of children, from one generation to the next.",
    "When Subhas Saha died during the pandemic, his son Souvik Saha was midway through his studies at Sir J.J. School of Art in Mumbai. CRDC is the continuation of his father's wish, joined to what Chitrankan began and to Souvik Saha's own research into material and perception.",
    "CRDC keeps its name in its initials for now. The full form will be announced when it is formally established.",
  ]) },
  { page: "about", key: "mission", sort: 3, title: "Mission", body_html: `<p>${aboutBlocks.mission}</p>` },
  { page: "about", key: "vision", sort: 4, title: "Vision", body_html: `<p>${aboutBlocks.vision}</p>` },
  { page: "about", key: "philosophy", sort: 5, title: "Philosophy", body_html: aboutBlocks.philosophy.map(([t, d]) => `<h3>${t}</h3><p>${d}</p>`).join("") },
  { page: "about", key: "objectives", sort: 6, title: "Future objectives", body_html: `<ul>${aboutBlocks.objectives.map((o) => `<li>${o}</li>`).join("")}</ul>` },
  { page: "founder", key: "intro", sort: 1, title: founder.name, body_html: `<p>${founder.roles}. ${founder.born}.</p>` },
  { page: "founder", key: "bio", sort: 2, title: "Biography", body_html: paras(founder.bio) },
  { page: "founder", key: "statement", sort: 3, title: "Artist statement", body_html: `<p>${founder.statement}</p>` },
  { page: "founder", key: "areas", sort: 4, title: "Areas of work", body_html: `<ul>${founder.areas.map((a) => `<li>${a}</li>`).join("")}</ul>` },
];

// ---------------------------------------------------------------- FAQ (Admin → FAQ)
export const faqList: { topic: string; question: string; answer_html: string }[] = [
  ...faqs.slice(0, 2).map(([q, a]) => ({ topic: "Consultancy", question: q, answer_html: `<p>${a}</p>` })),
  { topic: "Consultancy", question: "Can I reschedule or cancel a consultation?", answer_html: "<p>Yes, from the link in your confirmation email. More than 48 hours before your session you can reschedule or cancel for a full refund. Within 48 hours you can move it once to another date.</p>" },
  { topic: "Consultancy", question: faqs[2][0], answer_html: `<p>${faqs[2][1]}</p>` },
  { topic: "Artworks", question: faqs[3][0], answer_html: `<p>${faqs[3][1]}</p>` },
  { topic: "Artworks", question: "How are artworks shipped?", answer_html: "<p>Originals are crated and insured, free within India. International shipping is quoted individually. See the <a href=\"/policies/shipping\">shipping policy</a>.</p>" },
  { topic: "Commissions and materials", question: faqs[4][0], answer_html: `<p>${faqs[4][1]}</p>` },
  { topic: "Commissions and materials", question: "Can CRDC develop a pigment or surface for my project?", answer_html: "<p>Yes. Describe it in the <a href=\"/materials\">custom materials</a> form. Established recipes may show an indicative price; anything that needs research is always quoted individually.</p>" },
  { topic: "Research", question: faqs[5][0], answer_html: `<p>${faqs[5][1]}</p>` },
  { topic: "Research", question: "Can I submit research or propose a collaboration?", answer_html: "<p>Yes. Use the <a href=\"/collaborate\">collaboration form</a>, or the research submission section on the same page.</p>" },
  { topic: "Accounts", question: "Do I need an account?", answer_html: "<p>No. You can book, buy and enquire without one. An account keeps your consultations, orders and requests in one place and fills in your details for you.</p>" },
];

// ---------------------------------------------------------------- Membership (prepared, not yet open)
export const membershipPlans = [
  { slug: "student", name: "Student", audience: "student", price_inr_year: null, benefits: ["Reduced workshop fees", "Access to the digital library", "Studio discussion evenings"], active: false },
  { slug: "research", name: "Research", audience: "research", price_inr_year: null, benefits: ["Full research archive and laboratory notes", "Material encyclopedia data sheets", "Priority for collaborative projects"], active: false },
  { slug: "professional", name: "Professional", audience: "professional", price_inr_year: null, benefits: ["Priority consultancy booking", "Custom material sampling", "Private studio visits"], active: false },
];

// ---------------------------------------------------------------- Exhibition archive (from the CV)
export const projectsSeed = cv.filter((c) => c.section === "exhibition").map((c) => ({
  slug: c.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + c.year.slice(0, 4),
  title: c.title, kind: "exhibition", partners: c.place, year: parseInt(c.year.slice(-4), 10) || null, summary: c.year.includes(",") ? `Exhibited ${c.year}.` : "",
}));
