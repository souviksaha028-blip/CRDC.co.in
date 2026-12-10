/**
 * Admin collections. Each entry turns a database table into a list + edit screen in /admin.
 * To manage a new kind of content, add a table in a migration and describe it here.
 */
export type Role = "owner" | "manager" | "editor" | "viewer";
export type FieldType =
  | "text" | "textarea" | "richtext" | "number" | "money" | "boolean" | "select" | "date" | "datetime" | "time"
  | "image" | "images" | "tags" | "slug" | "json" | "lines" | "weekday" | "readonly";
export type Field = { name: string; label: string; type: FieldType; options?: string[]; required?: boolean; hint?: string; full?: boolean; from?: string };
export type Collection = {
  key: string; table: string; label: string; singular: string; group: "Business" | "Content" | "Laboratory" | "Institution";
  role: Role; list: string[]; order?: [string, boolean]; fields: Field[]; select?: string; filter?: { field: string; options: string[] };
  publicPath?: (row: Record<string, unknown>) => string | null; noCreate?: boolean;
};

const statusPub = { name: "status", label: "Status", type: "select" as const, options: ["draft", "scheduled", "published", "archived"], hint: "Scheduled entries appear automatically at the publish time." };
const evidence = { name: "evidence", label: "Evidence level", type: "select" as const, options: ["hypothesis", "preliminary", "verified"], hint: "Only mark verified when the method and results are documented." };

export const COLLECTIONS: Collection[] = [
  // ---------------- Business
  { key: "bookings", table: "bookings", label: "Bookings", singular: "Booking", group: "Business", role: "viewer", noCreate: true,
    select: "*, services(name), customers(name,email,phone)", list: ["ref", "starts_at", "services.name", "customers.name", "mode", "status"], order: ["starts_at", false],
    filter: { field: "status", options: ["held", "confirmed", "needs_attention", "completed", "cancelled", "expired"] },
    fields: [
      { name: "ref", label: "Reference", type: "readonly" }, { name: "starts_at", label: "Starts", type: "readonly" }, { name: "services.name", label: "Service", type: "readonly" },
      { name: "customers.name", label: "Client", type: "readonly" }, { name: "customers.email", label: "Email", type: "readonly" }, { name: "customers.phone", label: "Phone", type: "readonly" },
      { name: "customer_timezone", label: "Client time zone", type: "readonly" }, { name: "reschedule_count", label: "Times rescheduled by client", type: "readonly" }, { name: "price_inr", label: "Fee (₹)", type: "readonly" },
      { name: "requirement", label: "Requirement", type: "readonly", full: true },
      { name: "status", label: "Status", type: "select", options: ["held", "confirmed", "completed", "cancelled", "needs_attention", "expired"] },
      { name: "mode", label: "Format", type: "select", options: ["online", "in_person"] },
      { name: "meeting_link", label: "Meeting link", type: "text", hint: "Sent to the client; paste a Meet/Zoom link" },
      { name: "admin_notes", label: "Private notes", type: "textarea", full: true },
    ] },
  { key: "availability", table: "availability_rules", label: "Weekly hours", singular: "Opening window", group: "Business", role: "manager",
    list: ["weekday", "start_time", "end_time", "modes"], order: ["weekday", true],
    fields: [{ name: "weekday", label: "Day", type: "weekday", required: true }, { name: "start_time", label: "From", type: "time", required: true }, { name: "end_time", label: "To", type: "time", required: true }, { name: "modes", label: "Formats", type: "tags", hint: "online, in_person" }] },
  { key: "closures", table: "availability_overrides", label: "Holidays and special hours", singular: "Date exception", group: "Business", role: "manager",
    list: ["date", "closed", "start_time", "end_time", "note"], order: ["date", true],
    fields: [{ name: "date", label: "Date", type: "date", required: true }, { name: "closed", label: "Closed all day", type: "boolean" }, { name: "start_time", label: "Special hours from", type: "time", hint: "Leave empty when closed" }, { name: "end_time", label: "Special hours to", type: "time" }, { name: "note", label: "Note", type: "text" }] },
  { key: "services", table: "services", label: "Consultancy services", singular: "Service", group: "Business", role: "manager",
    select: "*, service_categories(name)", list: ["name", "service_categories.name", "duration_min", "price_inr", "active"], order: ["sort", true],
    fields: [
      { name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "URL name", type: "slug", from: "name" },
      { name: "category_id", label: "Category", type: "select", options: [], hint: "From service categories" },
      { name: "summary", label: "Short description", type: "textarea", full: true }, { name: "description_html", label: "Full description", type: "richtext", full: true },
      { name: "topics", label: "Topics", type: "tags", full: true }, { name: "audience", label: "Suitable for", type: "text", full: true },
      { name: "duration_min", label: "Duration (minutes)", type: "number", required: true }, { name: "price_inr", label: "Price (₹)", type: "money", required: true },
      { name: "modes", label: "Formats", type: "tags", hint: "online, in_person" }, { name: "requires_quote", label: "Quotation only (no online booking)", type: "boolean" },
      { name: "sort", label: "Order", type: "number" }, { name: "active", label: "Visible", type: "boolean" },
    ] },
  { key: "categories", table: "service_categories", label: "Service categories", singular: "Category", group: "Business", role: "manager", list: ["name", "slug", "active"], order: ["sort", true],
    fields: [{ name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "URL name", type: "slug", from: "name" }, { name: "intro", label: "Introduction", type: "textarea", full: true }, { name: "sort", label: "Order", type: "number" }, { name: "active", label: "Visible", type: "boolean" }] },
  { key: "artworks", table: "artworks", label: "Artworks", singular: "Artwork", group: "Business", role: "manager",
    list: ["images", "title", "year", "category", "price_mode", "price_inr", "status"], order: ["sort", true], publicPath: (r) => `/collection/${r.slug}`,
    filter: { field: "status", options: ["available", "reserved", "sold", "not_for_sale", "archived"] },
    fields: [
      { name: "title", label: "Title", type: "text", required: true }, { name: "slug", label: "URL name", type: "slug", from: "title" },
      { name: "images", label: "Photographs", type: "images", full: true, hint: "First image is the cover. Upload full resolution; the site resizes for each screen." },
      { name: "artist", label: "Artist", type: "text" }, { name: "year", label: "Year", type: "number" }, { name: "series", label: "Series", type: "text" },
      { name: "category", label: "Category", type: "select", options: ["painting", "drawing", "sculpture", "marble", "edition", "print", "experimental", "research"] },
      { name: "medium", label: "Medium", type: "text" }, { name: "materials", label: "Materials", type: "text" }, { name: "dimensions", label: "Dimensions", type: "text" }, { name: "edition", label: "Edition", type: "text" },
      { name: "description_html", label: "Description", type: "richtext", full: true }, { name: "concept_html", label: "Conceptual statement", type: "richtext", full: true },
      { name: "price_mode", label: "Price display", type: "select", options: ["show", "on_request", "hidden"], hint: "show = buy online · on_request = enquiry · hidden = no price shown" },
      { name: "price_inr", label: "Price (₹)", type: "money" },
      { name: "status", label: "Availability", type: "select", options: ["available", "reserved", "sold", "not_for_sale", "archived"] },
      { name: "shipping_note", label: "Shipping information", type: "textarea", full: true }, { name: "certificate", label: "Certificate of authenticity", type: "boolean" },
      { name: "in_shop", label: "Listed for sale", type: "boolean" }, { name: "featured", label: "Featured on home page", type: "boolean" }, { name: "published", label: "Published", type: "boolean" }, { name: "sort", label: "Order", type: "number" },
    ] },
  { key: "orders", table: "orders", label: "Orders", singular: "Order", group: "Business", role: "viewer", noCreate: true,
    select: "*, customers(name,email,phone), order_items(title,price_inr)", list: ["ref", "created_at", "customers.name", "total_inr", "status"], order: ["created_at", false],
    filter: { field: "status", options: ["pending_payment", "paid", "packed", "shipped", "delivered", "cancelled", "refunded", "needs_attention"] },
    fields: [
      { name: "ref", label: "Reference", type: "readonly" }, { name: "customers.name", label: "Client", type: "readonly" }, { name: "customers.email", label: "Email", type: "readonly" }, { name: "customers.phone", label: "Phone", type: "readonly" },
      { name: "shipping_address", label: "Shipping address", type: "readonly", full: true }, { name: "order_items", label: "Items", type: "readonly", full: true }, { name: "total_inr", label: "Total (₹)", type: "readonly" },
      { name: "status", label: "Status", type: "select", options: ["pending_payment", "paid", "packed", "shipped", "delivered", "cancelled", "refunded", "needs_attention"] },
      { name: "tracking_carrier", label: "Carrier", type: "text" }, { name: "tracking_number", label: "Tracking number", type: "text" }, { name: "admin_notes", label: "Private notes", type: "textarea", full: true },
    ] },
  { key: "enquiries", table: "enquiries", label: "Enquiries", singular: "Enquiry", group: "Business", role: "viewer", noCreate: true,
    select: "*, customers(name,email,phone,country)", list: ["ref", "created_at", "kind", "customers.name", "subject", "status"], order: ["created_at", false],
    filter: { field: "kind", options: ["commission", "material", "collaboration", "contact", "research_submission", "artwork"] },
    fields: [
      { name: "ref", label: "Reference", type: "readonly" }, { name: "kind", label: "Type", type: "readonly" }, { name: "customers.name", label: "From", type: "readonly" }, { name: "customers.email", label: "Email", type: "readonly" },
      { name: "customers.phone", label: "Phone", type: "readonly" }, { name: "customers.country", label: "Country", type: "readonly" },
      { name: "details", label: "Answers", type: "readonly", full: true }, { name: "message", label: "Message", type: "readonly", full: true }, { name: "attachments", label: "Attachments", type: "readonly", full: true },
      { name: "status", label: "Status", type: "select", options: ["new", "in_review", "quoted", "accepted", "in_progress", "completed", "declined", "archived"] },
      { name: "admin_notes", label: "Private notes", type: "textarea", full: true },
    ] },
  { key: "quotes", table: "quotes", label: "Quotations", singular: "Quotation", group: "Business", role: "manager",
    select: "*, customers(name,email)", list: ["ref", "title", "customers.name", "total_inr", "status"], order: ["created_at", false],
    fields: [
      { name: "title", label: "Project title", type: "text", required: true, full: true },
      { name: "customer_email", label: "Client email", type: "text", required: true, hint: "Existing client or a new one" }, { name: "customer_name", label: "Client name", type: "text" },
      { name: "enquiry_ref", label: "From enquiry (reference)", type: "text", hint: "Optional, e.g. CRDC-E-ABC123" },
      { name: "lines", label: "Line items", type: "lines", full: true, hint: "Materials, research hours, labour, production, shipping, special requirements" },
      { name: "deposit_percent", label: "Deposit %", type: "number" }, { name: "valid_until", label: "Valid until", type: "date" },
      { name: "notes", label: "Notes for the client", type: "textarea", full: true },
      { name: "status", label: "Status", type: "select", options: ["draft", "sent", "accepted", "deposit_paid", "paid", "expired", "cancelled"], hint: "Set to sent to email the client a secure payment link." },
    ] },
  { key: "material-pricing", table: "material_pricing", label: "Material pricing", singular: "Price rule", group: "Business", role: "manager", list: ["category", "name", "unit", "base_price_inr", "quote_only", "active"], order: ["sort", true],
    fields: [
      { name: "category", label: "Category", type: "select", options: ["natural_pigment", "dye", "marble_colour", "surface_prep", "formulation", "texture", "medium", "research"] },
      { name: "name", label: "Name", type: "text", required: true }, { name: "unit", label: "Unit", type: "select", options: ["g", "kg", "ml", "l", "sqft", "sample"] },
      { name: "base_price_inr", label: "Price per unit (₹)", type: "money", hint: "Leave empty for quotation only" }, { name: "min_qty", label: "Minimum quantity", type: "number" },
      { name: "complexity", label: "Complexity multipliers", type: "json", hint: '{"standard":1,"advanced":1.5,"research":null} (null = always quote)' },
      { name: "research_hour_inr", label: "Research hour rate (₹)", type: "money" }, { name: "lead_time_days", label: "Lead time (days)", type: "number" },
      { name: "quote_only", label: "Always quotation", type: "boolean" }, { name: "active", label: "Active", type: "boolean" }, { name: "sort", label: "Order", type: "number" },
    ] },
  { key: "workshops", table: "workshops", label: "Workshops", singular: "Workshop", group: "Business", role: "manager", list: ["title", "kind", "starts_at", "capacity", "price_inr", "status"], order: ["starts_at", false],
    fields: [
      { name: "title", label: "Title", type: "text", required: true }, { name: "slug", label: "URL name", type: "slug", from: "title" },
      { name: "kind", label: "Kind", type: "select", options: ["workshop", "course", "talk", "discussion", "private"] }, { name: "summary", label: "Summary", type: "textarea", full: true },
      { name: "description_html", label: "Description", type: "richtext", full: true }, { name: "starts_at", label: "Starts", type: "datetime", hint: "Leave empty for an on-request programme" }, { name: "ends_at", label: "Ends", type: "datetime" },
      { name: "location", label: "Location", type: "text" }, { name: "mode", label: "Format", type: "select", options: ["in_person", "online"] }, { name: "group_size", label: "Group", type: "text" },
      { name: "capacity", label: "Seats", type: "number" }, { name: "price_inr", label: "Price per seat (₹)", type: "money" }, statusPub,
    ] },
  { key: "registrations", table: "workshop_registrations", label: "Registrations", singular: "Registration", group: "Business", role: "viewer", noCreate: true,
    select: "*, workshops(title), customers(name,email)", list: ["ref", "workshops.title", "customers.name", "seats", "amount_inr", "status"], order: ["created_at", false],
    fields: [{ name: "ref", label: "Reference", type: "readonly" }, { name: "workshops.title", label: "Programme", type: "readonly" }, { name: "customers.email", label: "Email", type: "readonly" }, { name: "status", label: "Status", type: "select", options: ["pending_payment", "confirmed", "cancelled"] }] },
  { key: "payments", table: "payments", label: "Payments", singular: "Payment", group: "Business", role: "viewer", noCreate: true,
    list: ["created_at", "kind", "amount_inr", "status", "razorpay_payment_id"], order: ["created_at", false],
    fields: [{ name: "kind", label: "For", type: "readonly" }, { name: "amount_inr", label: "Amount (₹)", type: "readonly" }, { name: "status", label: "Status", type: "readonly" }, { name: "razorpay_order_id", label: "Razorpay order", type: "readonly" }, { name: "razorpay_payment_id", label: "Razorpay payment", type: "readonly", hint: "Refunds are issued from the Razorpay dashboard" }] },
  { key: "customers", table: "customers", label: "Customers", singular: "Customer", group: "Business", role: "viewer", list: ["name", "email", "phone", "country", "created_at"], order: ["created_at", false],
    fields: [{ name: "name", label: "Name", type: "text" }, { name: "email", label: "Email", type: "text", required: true }, { name: "phone", label: "Phone", type: "text" }, { name: "country", label: "Country", type: "text" }, { name: "notes", label: "Notes", type: "textarea", full: true }] },

  // ---------------- Content
  { key: "journal", table: "posts", label: "Journal", singular: "Entry", group: "Content", role: "editor", list: ["title", "category", "publish_at", "status"], order: ["publish_at", false], publicPath: (r) => `/journal/${r.slug}`,
    filter: { field: "status", options: ["draft", "scheduled", "published", "archived"] },
    fields: [
      { name: "title", label: "Title", type: "text", required: true, full: true }, { name: "slug", label: "URL name", type: "slug", from: "title" },
      { name: "category", label: "Category", type: "select", options: ["Daily thoughts", "Observations", "Research notes", "Discoveries", "Studio", "Behind the scenes", "Travel", "Reflections", "Memories", "Announcements", "Projects", "Exhibitions"] },
      { name: "tags", label: "Tags", type: "tags" }, { name: "cover_url", label: "Cover image", type: "image" },
      { name: "excerpt", label: "Summary", type: "textarea", full: true }, { name: "body_html", label: "Entry", type: "richtext", full: true, hint: "Images, galleries, captions and video embeds are supported" },
      { name: "publish_at", label: "Publish date and time", type: "datetime" }, statusPub,
    ] },
  { key: "gallery", table: "gallery_items", label: "Gallery and archive", singular: "Gallery item", group: "Content", role: "editor", list: ["media_url", "title", "category", "year", "published"], order: ["sort", true],
    fields: [
      { name: "title", label: "Title", type: "text", required: true }, { name: "category", label: "Category", type: "select", options: ["painting", "drawing", "sculpture", "marble", "installation", "experiment", "research", "sketchbook", "process", "video"] },
      { name: "media_url", label: "Image", type: "image", required: true }, { name: "video_url", label: "Video file or URL", type: "text" },
      { name: "year", label: "Year", type: "number" }, { name: "medium", label: "Medium", type: "text" }, { name: "dimensions", label: "Dimensions", type: "text" },
      { name: "caption", label: "Caption", type: "textarea", full: true }, { name: "sort", label: "Order", type: "number" }, { name: "published", label: "Published", type: "boolean" },
    ] },
  { key: "concepts", table: "concepts", label: "Concepts", singular: "Concept", group: "Content", role: "editor", list: ["title", "epigraph", "status"], order: ["sort", true], publicPath: (r) => `/concepts#${r.slug}`,
    fields: [{ name: "title", label: "Title", type: "text", required: true }, { name: "slug", label: "URL name", type: "slug", from: "title" }, { name: "epigraph", label: "Epigraph", type: "textarea", full: true }, { name: "image_url", label: "Image", type: "image" }, { name: "body_html", label: "Essay", type: "richtext", full: true }, { name: "sort", label: "Order", type: "number" }, statusPub] },
  { key: "projects", table: "projects", label: "Projects and exhibitions", singular: "Project", group: "Content", role: "editor", list: ["title", "kind", "year", "published"], order: ["year", false],
    fields: [{ name: "title", label: "Title", type: "text", required: true }, { name: "slug", label: "URL name", type: "slug", from: "title" }, { name: "kind", label: "Kind", type: "select", options: ["exhibition", "collaboration", "public art", "residency", "publication"] }, { name: "partners", label: "Partners", type: "text" }, { name: "year", label: "Year", type: "number" }, { name: "image_url", label: "Image", type: "image" }, { name: "summary", label: "Summary", type: "textarea", full: true }, { name: "body_html", label: "Text", type: "richtext", full: true }, { name: "published", label: "Published", type: "boolean" }] },
  { key: "publications", table: "publications", label: "Publications and library", singular: "Publication", group: "Content", role: "editor", list: ["title", "kind", "year", "members_only"], order: ["year", false],
    fields: [{ name: "title", label: "Title", type: "text", required: true }, { name: "kind", label: "Kind", type: "select", options: ["paper", "essay", "catalogue", "lecture"] }, { name: "year", label: "Year", type: "number" }, { name: "summary", label: "Summary", type: "textarea", full: true }, { name: "file_url", label: "File (PDF)", type: "image", hint: "Upload a PDF to the media library" }, { name: "members_only", label: "Members only (future)", type: "boolean" }, { name: "published", label: "Published", type: "boolean" }] },

  // ---------------- Laboratory
  { key: "research", table: "research_projects", label: "Research projects", singular: "Research project", group: "Laboratory", role: "editor", list: ["title", "subject", "evidence", "stage", "status"], order: ["publish_at", false], publicPath: (r) => `/laboratory/${r.slug}`,
    fields: [
      { name: "title", label: "Title", type: "text", required: true, full: true }, { name: "slug", label: "URL name", type: "slug", from: "title" }, { name: "subject", label: "Subject", type: "text" },
      evidence, { name: "stage", label: "Stage", type: "select", options: ["ongoing", "paused", "concluded"] }, { name: "images", label: "Photographs and diagrams", type: "images", full: true },
      { name: "abstract", label: "Abstract", type: "textarea", full: true }, { name: "question", label: "Research question", type: "textarea", full: true },
      { name: "background_html", label: "Background", type: "richtext", full: true }, { name: "methodology_html", label: "Methodology", type: "richtext", full: true },
      { name: "materials", label: "Materials", type: "textarea", full: true }, { name: "process_html", label: "Experimental process", type: "richtext", full: true },
      { name: "observations_html", label: "Observations", type: "richtext", full: true }, { name: "results_html", label: "Results", type: "richtext", full: true },
      { name: "future_html", label: "Future possibilities", type: "richtext", full: true }, { name: "references_html", label: "References and publications", type: "richtext", full: true },
      { name: "publish_at", label: "Publish at", type: "datetime" }, statusPub,
    ] },
  { key: "research-notes", table: "research_notes", label: "Laboratory notes", singular: "Note", group: "Laboratory", role: "editor", select: "*, research_projects(title)", list: ["noted_on", "title", "research_projects.title", "evidence", "published"], order: ["noted_on", false],
    fields: [{ name: "project_id", label: "Project", type: "select", options: [], required: true }, { name: "title", label: "Title", type: "text", required: true }, { name: "noted_on", label: "Date", type: "date" }, evidence, { name: "body_html", label: "Note", type: "richtext", full: true }, { name: "images", label: "Images", type: "images", full: true }, { name: "published", label: "Published", type: "boolean" }] },
  { key: "encyclopedia", table: "materials_encyclopedia", label: "Material encyclopedia", singular: "Material", group: "Laboratory", role: "editor", list: ["name", "family", "evidence", "published"], order: ["name", true],
    fields: [{ name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "URL name", type: "slug", from: "name" }, { name: "family", label: "Family", type: "text" }, { name: "colour_index", label: "Colour Index", type: "text" }, { name: "origin", label: "Origin", type: "textarea", full: true }, { name: "properties", label: "Properties", type: "textarea", full: true }, { name: "safety", label: "Safety", type: "textarea", full: true }, { name: "notes_html", label: "CRDC notes", type: "richtext", full: true }, evidence, { name: "published", label: "Published", type: "boolean" }] },

  // ---------------- Institution
  { key: "history", table: "history_entries", label: "Institutional history", singular: "History entry", group: "Institution", role: "editor", list: ["date_label", "title", "kind", "published"], order: ["sort", true],
    fields: [{ name: "date_label", label: "Date label", type: "text", hint: "e.g. 2019, June 2019, Childhood" }, { name: "year", label: "Year (for ordering)", type: "number" }, { name: "kind", label: "Kind", type: "select", options: ["milestone", "memory", "development"] }, { name: "title", label: "Title", type: "text", required: true, full: true }, { name: "body_html", label: "Story", type: "richtext", full: true }, { name: "image_url", label: "Photograph", type: "image" }, { name: "image_caption", label: "Caption", type: "text" }, { name: "sort", label: "Order", type: "number" }, { name: "published", label: "Published", type: "boolean" }] },
  { key: "cv", table: "cv_entries", label: "Founder CV", singular: "CV entry", group: "Institution", role: "editor", list: ["section", "year", "title", "place"], order: ["sort", true],
    fields: [{ name: "section", label: "Section", type: "select", options: ["position", "education", "exhibition", "award", "workshop", "research"] }, { name: "year", label: "Year", type: "text" }, { name: "title", label: "Title", type: "text", required: true, full: true }, { name: "place", label: "Place", type: "text" }, { name: "detail", label: "Detail", type: "textarea", full: true }, { name: "sort", label: "Order", type: "number" }, { name: "published", label: "Published", type: "boolean" }] },
  { key: "pages", table: "page_blocks", label: "Page text", singular: "Page block", group: "Institution", role: "editor", list: ["page", "key", "title", "published"], order: ["page", true],
    fields: [{ name: "page", label: "Page", type: "select", options: ["home", "about", "founder", "consultancy", "commission", "materials", "education", "collaborate"] }, { name: "key", label: "Block", type: "text", hint: "e.g. hero, mission, vision, statement" }, { name: "title", label: "Heading", type: "text", full: true }, { name: "body_html", label: "Text", type: "richtext", full: true }, { name: "sort", label: "Order", type: "number" }, { name: "published", label: "Published", type: "boolean" }] },
  { key: "faqs", table: "faqs", label: "Questions (FAQ)", singular: "Question", group: "Institution", role: "editor", list: ["topic", "question", "published"], order: ["sort", true],
    publicPath: () => "/faq",
    fields: [{ name: "topic", label: "Topic", type: "select", options: ["Consultancy", "Artworks", "Commissions and materials", "Research", "Accounts", "General"], required: true }, { name: "question", label: "Question", type: "text", required: true, full: true }, { name: "answer_html", label: "Answer", type: "richtext", full: true }, { name: "sort", label: "Order", type: "number" }, { name: "published", label: "Published", type: "boolean" }] },
  { key: "membership-interest", table: "membership_interest", label: "Membership interest", singular: "Interested person", group: "Institution", role: "viewer", noCreate: true, list: ["created_at", "name", "email", "plan_slug"], order: ["created_at", false],
    fields: [{ name: "name", label: "Name", type: "readonly" }, { name: "email", label: "Email", type: "readonly" }, { name: "plan_slug", label: "Plan", type: "readonly" }, { name: "note", label: "Note", type: "readonly", full: true }, { name: "created_at", label: "Registered", type: "readonly" }] },
  { key: "membership", table: "membership_plans", label: "Membership plans", singular: "Plan", group: "Institution", role: "owner", list: ["name", "audience", "price_inr_year", "active"],
    fields: [{ name: "name", label: "Name", type: "text", required: true }, { name: "slug", label: "URL name", type: "slug", from: "name" }, { name: "audience", label: "Audience", type: "select", options: ["student", "research", "professional"] }, { name: "price_inr_year", label: "Price per year (₹)", type: "money" }, { name: "benefits", label: "Benefits", type: "tags", full: true }, { name: "active", label: "Active (Phase 5)", type: "boolean" }] },
];

export const byKey = (k: string) => COLLECTIONS.find((c) => c.key === k);
export const ROLE_LEVEL: Record<Role, number> = { viewer: 1, editor: 2, manager: 3, owner: 4 };
/** Every staff member can read; editing needs the collection's role (private business records need manager). */
export const canSee = (role: Role | null | undefined, _c: Collection) => !!role;
export const canEdit = (role: Role | null | undefined, c: Collection) => !!role && ROLE_LEVEL[role] >= ROLE_LEVEL[c.role === "viewer" ? "manager" : c.role];
