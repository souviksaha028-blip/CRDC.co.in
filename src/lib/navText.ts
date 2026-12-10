import type { NavItem } from "./nav";

/**
 * The navigation editor in Admin → Settings uses plain text:
 *   Institution                      ← a menu heading
 *   - About CRDC | /about | Origin   ← an item inside it (label | link | optional note)
 *   Journal | /journal               ← a single link in the main bar
 */
export function navToText(nav: NavItem[]) {
  return nav.map((n) => n.href ? `${n.label} | ${n.href}` : [n.label, ...(n.children || []).map((c) => `- ${c.label} | ${c.href}${c.note ? ` | ${c.note}` : ""}`)].join("\n")).join("\n");
}

const okHref = (h: string) => /^\/[\w\-/#?=&.]*$/.test(h) || /^https:\/\/[^\s]+$/.test(h);

export function textToNav(text: string): { nav?: NavItem[]; error?: string } {
  const nav: NavItem[] = [];
  for (const [i, raw] of text.split("\n").entries()) {
    const line = raw.trim();
    if (!line) continue;
    const child = line.startsWith("-");
    const [label, href, note] = line.replace(/^-\s*/, "").split("|").map((x) => x.trim());
    if (!label) return { error: `Line ${i + 1}: missing a name.` };
    if (href !== undefined && !okHref(href)) return { error: `Line ${i + 1}: “${href}” is not a valid link. Use /page or https://…` };
    if (child) {
      const parent = nav[nav.length - 1];
      if (!parent || parent.href) return { error: `Line ${i + 1}: an item starting with “-” must come under a menu heading.` };
      if (!href) return { error: `Line ${i + 1}: menu items need a link.` };
      parent.children!.push({ label, href, note: note || "" });
    } else nav.push(href ? { label, href } : { label, children: [] });
  }
  if (!nav.length) return { error: "The menu cannot be empty." };
  const empty = nav.find((n) => !n.href && !n.children?.length);
  if (empty) return { error: `“${empty.label}” has no items. Add lines starting with “-” under it, or give it a link.` };
  return { nav };
}
