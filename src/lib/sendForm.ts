import { site } from '@/data/site';

/**
 * Emails a form submission to the hospital inbox through FormSubmit
 * (formsubmit.co), so the static site needs no backend of its own.
 *
 * The very first submission makes FormSubmit send an activation email to
 * the inbox; until someone clicks it, submissions are not delivered.
 */
const ENDPOINT = `https://formsubmit.co/ajax/${site.email.general}`;

export async function sendForm(subject: string, fields: Record<string, string>): Promise<void> {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: subject,
      _template: 'table',
      _captcha: 'false',
      // Lets staff hit "Reply" to answer the person directly when they gave an email.
      ...(fields.Email ? { _replyto: fields.Email } : {}),
      ...fields,
    }),
  });
  const data = (await res.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
  if (!res.ok || String(data?.success) !== 'true') throw new Error(data?.message ?? `Form submission failed (${res.status})`);
}
