// Saves a signup to Resend contacts, emails the person a confirmation and tells the owner.
// Vercel environment variables:
//   RESEND_API_KEY  secret key from resend.com
//   RESEND_FROM     sender on a domain verified in Resend, e.g. "ReelDlz <hello@example.com>"
//   OWNER_EMAIL     where new signup notices go (also the reply-to address)

const resend = (path, body) =>
  fetch(`https://api.resend.com${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });

const welcome = `Be the first to know when we drop. You're on the list.

ReelDlz is coming soon. Born in South Florida. Built by young anglers.

We'll email you when we drop affordable fishing gear and coastal apparel. We ship within the USA only.

Fish different,
ReelDlz

Didn't sign up, or want off the list? Just reply to this email.`;

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const { RESEND_API_KEY, RESEND_FROM, OWNER_EMAIL } = process.env;
  if (!RESEND_API_KEY || !RESEND_FROM) return res.status(503).json({ error: "closed" });

  const body = req.body || {};
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  if (body._honey) return res.status(200).json({ ok: true });
  if (email.length > 254 || !/^[^\s@/?#]+@[^\s@/?#]+\.[^\s@/?#]+$/.test(email) || (phone && !/^[0-9()+.\- ]{7,20}$/.test(phone))) {
    return res.status(400).json({ error: "invalid" });
  }

  try {
    // Someone already on the list gets no second email, so the form can't be used to flood an inbox.
    const existing = await resend(`/contacts/${encodeURIComponent(email)}`);
    if (existing.ok) return res.status(200).json({ ok: true, already: true });
    if (existing.status !== 404) throw new Error(`lookup ${existing.status} ${await existing.text()}`);

    let saved = await resend("/contacts", phone ? { email, properties: { phone } } : { email });
    // Fails if the "phone" property hasn't been created in Resend; the address still gets saved.
    if (!saved.ok && phone) saved = await resend("/contacts", { email });
    if (!saved.ok) throw new Error(`save ${saved.status} ${await saved.text()}`);

    const send = async (message) => {
      try {
        const r = await resend("/emails", { from: RESEND_FROM, ...message });
        if (!r.ok) console.error("email not sent", r.status, await r.text());
        return r.ok;
      } catch (error) {
        console.error("email not sent", error);
        return false;
      }
    };
    const [emailed] = await Promise.all([
      send({ to: email, subject: "You're on the list: be the first to know when we drop", text: welcome, ...(OWNER_EMAIL && { reply_to: OWNER_EMAIL }) }),
      OWNER_EMAIL && send({ to: OWNER_EMAIL, subject: "New ReelDlz signup", text: `Email: ${email}\nPhone: ${phone || "not given"}` }),
    ]);
    return res.status(200).json({ ok: true, emailed });
  } catch (error) {
    console.error("signup failed", error);
    return res.status(502).json({ error: "failed" });
  }
};
