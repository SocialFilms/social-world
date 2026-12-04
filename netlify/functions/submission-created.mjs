// Runs automatically on Netlify every time a website form is submitted.
// For the Creator Collective form it sends two emails through Resend (resend.com):
//   1. a thank-you confirmation to the creator who applied
//   2. a copy of the application to info@socialfilms.ca
// Needs one setting in Netlify (Site configuration > Environment variables):
//   RESEND_API_KEY  — your Resend API key (never put it in this file)
// Optional: FROM_EMAIL (default "Social Films <info@socialfilms.ca>"), NOTIFY_EMAIL (default info@socialfilms.ca)

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function send(key, msg) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(msg),
  });
  if (!r.ok) console.error("Resend error", r.status, await r.text());
}

export const handler = async (event) => {
  const { payload } = JSON.parse(event.body || "{}");
  if (!payload || payload.form_name !== "creator-collective") return { statusCode: 200, body: "skip" };

  const key = process.env.RESEND_API_KEY;
  if (!key) { console.warn("RESEND_API_KEY is not set, so no emails were sent"); return { statusCode: 200, body: "no key" }; }

  const from = process.env.FROM_EMAIL || "Social Films <info@socialfilms.ca>";
  const notify = process.env.NOTIFY_EMAIL || "info@socialfilms.ca";
  const d = payload.data || {};
  const name = (d.name || "").trim();
  const first = name.split(/\s+/)[0] || "there";
  const other = (d["creator-other"] || "").trim();
  const types = [].concat(d["creator-type"] || []).map((t) => (t === "Other" && other ? `Other (${other})` : t)).join(", ");

  const wrap = (inner) => `<div style="background:#141414;padding:32px 20px;font-family:Helvetica,Arial,sans-serif;color:#fff">
    <div style="max-width:560px;margin:0 auto">
      <div style="font-weight:800;font-size:20px;letter-spacing:-.02em;color:#FFD60A">SOCIAL FILMS</div>
      ${inner}
      <p style="margin:32px 0 0;font-size:13px;color:#808080">Social Films · <a href="https://socialfilms.world" style="color:#FFD60A">socialfilms.world</a></p>
    </div></div>`;

  if (d.email) {
    await send(key, {
      from, to: d.email, reply_to: notify,
      subject: "Thanks for applying to the Social Films Creator Collective",
      html: wrap(`<h1 style="font-size:28px;line-height:1.1;margin:24px 0 16px">Thanks for applying, ${esc(first)}!</h1>
        <p style="font-size:16px;line-height:1.6;color:#B3B3B3">We&rsquo;ve received your application to the Social Films Creator Collective, our creator program funded by the Social Films Initiative.</p>
        <p style="font-size:16px;line-height:1.6;color:#B3B3B3">We review every application alongside our upcoming missions. Depending on your skill level and the mission, we offer hosted or paid opportunities, and we&rsquo;ll reach out if you&rsquo;re a good match.</p>
        <p style="font-size:16px;line-height:1.6;color:#fff;font-weight:700">Shoot with empathy.</p>`),
      text: `Thanks for applying, ${first}!\n\nWe've received your application to the Social Films Creator Collective, our creator program funded by the Social Films Initiative.\n\nWe review every application alongside our upcoming missions. Depending on your skill level and the mission, we offer hosted or paid opportunities, and we'll reach out if you're a good match.\n\nShoot with empathy.\nSocial Films — socialfilms.world`,
    });
  }

  const row = (k, v) => `<tr><td style="padding:6px 12px 6px 0;color:#808080;vertical-align:top">${k}</td><td style="padding:6px 0">${esc(v) || "—"}</td></tr>`;
  await send(key, {
    from, to: notify, reply_to: d.email || undefined,
    subject: `New Creator Collective application: ${name || "(no name)"}`,
    html: wrap(`<h1 style="font-size:22px;margin:24px 0 12px">New Creator Collective application</h1>
      <table style="font-size:15px;line-height:1.5;color:#fff">${row("Name", name)}${row("Email", d.email)}${row("Creator type", types)}${row("Preferred regions", d.regions)}${row("Portfolio", d.portfolio)}${row("Video resume", d["video-resume"])}${row("Why join", d.why)}</table>`),
  });

  return { statusCode: 200, body: "sent" };
};
