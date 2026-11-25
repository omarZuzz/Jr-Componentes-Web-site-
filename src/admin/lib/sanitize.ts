import DOMPurify from 'dompurify';

/** Sanea HTML permitiendo solo las etiquetas del editor simple. */
export function sanitizeHtml(html: string): string {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'strong', 'i', 'em', 'u', 'p', 'br', 'ul', 'ol', 'li', 'a'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ADD_ATTR: ['target', 'rel'],
  });
  // Forzar target=_blank + rel seguro en enlaces.
  return clean.replace(
    /<a\s+([^>]*?)>/gi,
    (_, attrs) => {
      const has = /target=/i.test(attrs);
      const extra = has ? '' : ' target="_blank" rel="noopener noreferrer"';
      return `<a ${attrs}${extra}>`;
    },
  );
}
