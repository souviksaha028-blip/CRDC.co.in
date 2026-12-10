export type NavItem = { label: string; href?: string; children?: { label: string; href: string; note: string }[] };
/** Six top-level entries; everything else lives one level down. */
export const NAV: NavItem[] = [
  { label: "Institution", children: [
    { label: "About CRDC", href: "/about", note: "Origin, mission, vision and history" },
    { label: "Founder", href: "/founder", note: "Souvik Saha: profile, CV, statement" },
    { label: "Concepts", href: "/concepts", note: "The thinking behind the work" },
    { label: "Contact", href: "/contact", note: "Studio, enquiries and press" },
  ] },
  { label: "Collection", children: [
    { label: "Gallery and archive", href: "/gallery", note: "Works, experiments, process" },
    { label: "Acquire artwork", href: "/collection", note: "Original works for sale" },
    { label: "Commission a work", href: "/commission", note: "Portraits, marble, installations" },
  ] },
  { label: "Laboratory", children: [
    { label: "Research archive", href: "/laboratory", note: "Projects, notes and evidence" },
    { label: "Material encyclopedia", href: "/laboratory/encyclopedia", note: "Pigments, dyes, stone, supports" },
    { label: "Custom materials", href: "/materials", note: "Request a pigment, dye or surface" },
  ] },
  { label: "Consultancy", href: "/consultancy" },
  { label: "Learn", children: [
    { label: "Education and workshops", href: "/education", note: "Courses, workshops, discussions" },
    { label: "Collaborate", href: "/collaborate", note: "Research, exhibitions, partnerships" },
  ] },
  { label: "Journal", href: "/journal" },
];
