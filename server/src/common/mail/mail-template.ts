export interface MailContent {
  subject: string;
  paragraphs: string[];
  action?: { label: string; url: string };
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Ista poruka kao HTML i kao običan tekst. */
export function renderMail({ subject, paragraphs, action }: MailContent): {
  html: string;
  text: string;
} {
  const body = paragraphs
    .map((text) => `<p style="margin:0 0 16px">${escapeHtml(text)}</p>`)
    .join('');
  const url = action && escapeHtml(action.url);
  const button = action
    ? `<p style="margin:24px 0"><a href="${url}" style="display:inline-block;padding:14px 24px;background:#1d3fbf;color:#ffffff;font-weight:bold;text-decoration:none">${escapeHtml(action.label)}</a></p>
<p style="margin:0 0 16px;font-size:14px">Ako dugme ne radi, otvorite: <a href="${url}">${url}</a></p>`
    : '';
  return {
    html: `<!doctype html>
<html lang="sr-Latn">
<head><meta charset="utf-8"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;background:#ffd21f;font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#14161f">
<div style="max-width:560px;margin:0 auto;padding:32px 16px">
<p style="margin:0 0 16px;font-size:20px;font-weight:bold">Leasewise</p>
<div style="padding:28px 24px;background:#ffffff">
<h1 style="margin:0 0 16px;font-size:26px;line-height:1.2">${escapeHtml(subject)}</h1>
${body}${button}
</div>
</div>
</body>
</html>
`,
    text: [
      subject,
      ...paragraphs,
      ...(action ? [`${action.label}: ${action.url}`] : []),
    ].join('\n\n'),
  };
}
