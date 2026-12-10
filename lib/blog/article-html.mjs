const element = /^<\/?(?:p|h3|ul|ol|li|strong|em|blockquote|table|thead|tbody|tr|th|td)>$/;
const link = /^<a href="((?:https:\/\/numelyra\.online)?\/en\/[a-z0-9/-]+)">$/;

export function safeArticleHtml(html) {
  return html.replace(/<[^<>]*>|</g, (token) => {
    if (element.test(token) || token === '</a>') return token;
    const match = link.exec(token);
    if (match) return '<a href="' + match[1] + '">';
    return '&lt;' + token.slice(1);
  });
}
