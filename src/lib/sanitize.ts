import sanitize from "sanitize-html";
/** Clean rich text written in the admin editor before it is rendered. */
export const cleanHtml = (html?: string | null) =>
  sanitize(html || "", {
    allowedTags: sanitize.defaults.allowedTags.concat(["img", "figure", "figcaption", "video", "source", "h1", "h2", "iframe"]),
    allowedAttributes: { a: ["href", "title", "target", "rel"], img: ["src", "alt", "width", "height", "loading"], video: ["src", "controls", "poster", "width"], source: ["src", "type"], iframe: ["src", "title", "allow", "allowfullscreen", "loading"], figure: ["class"], "*": ["class"] },
    allowedSchemes: ["https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https", "data"] },
    // Video embeds from the editor: only these hosts may appear in an iframe
    allowedIframeHostnames: ["www.youtube-nocookie.com", "www.youtube.com", "player.vimeo.com"],
    transformTags: { a: sanitize.simpleTransform("a", { rel: "noopener noreferrer" }) },
  });
