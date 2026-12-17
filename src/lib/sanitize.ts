import sanitizeHtmlLib from "sanitize-html";

const options: sanitizeHtmlLib.IOptions = {
  allowedTags: [
    "p", "br", "strong", "b", "em", "i", "u", "h2", "h3", "h4",
    "ul", "ol", "li", "blockquote", "a", "hr",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  transformTags: {
    a: sanitizeHtmlLib.simpleTransform("a", { rel: "noopener noreferrer nofollow", target: "_blank" }),
  },
};

export function sanitizeRichText(html: string) {
  return sanitizeHtmlLib(html, options);
}

export function sanitizePlain(text: string) {
  return sanitizeHtmlLib(text, { allowedTags: [], allowedAttributes: {} });
}
