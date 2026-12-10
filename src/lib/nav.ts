export type NavChild = { label: string; href: string; note: string };
export type NavItem = { label: string; href?: string; children?: NavChild[] };

/** Default navigation. The owner can rename, reorder or hide items in Admin → Settings → Navigation. */
export const NAV: NavItem[] = [
  { label: "Institution", children: [
    { label: "About CRDC", href: "/about", note: "Origin, mission, vision and history" },
    { label: "Founder", href: "/founder", note: "Souvik Saha: profile, CV, statement" },
    { label: "Concepts", href: "/concepts", note: "The thinking behind the work" },
    { label: "Archive", href: "/archive", note: "Exhibitions, projects and milestones" },
    { label: "Questions", href: "/faq", note: "How consultations, orders and research work" },
    { label: "Contact", href: "/contact", note: "Studio, enquiries and press" },
  ] },
  { label: "Collection", children: [
    { label: "Gallery", href: "/gallery", note: "Works, experiments, process" },
    { label: "Acquire artwork", href: "/collection", note: "Original works for sale" },
    { label: "Commission a work", href: "/commission", note: "Portraits, marble, installations" },
  ] },
  { label: "Laboratory", children: [
    { label: "Research archive", href: "/laboratory", note: "Projects, notes and evidence" },
    { label: "Material encyclopedia", href: "/laboratory/encyclopedia", note: "Pigments, dyes, stone, supports" },
    { label: "Custom materials", href: "/materials", note: "Request a pigment, dye or surface" },
    { label: "Library", href: "/library", note: "Papers, essays and catalogues" },
  ] },
  { label: "Consultancy", href: "/consultancy" },
  { label: "Learn", children: [
    { label: "Education and workshops", href: "/education", note: "Courses, workshops, discussions" },
    { label: "Collaborate", href: "/collaborate", note: "Research, exhibitions, partnerships" },
    { label: "Membership", href: "/membership", note: "For students, researchers, professionals" },
  ] },
  { label: "Journal", href: "/journal" },
];
