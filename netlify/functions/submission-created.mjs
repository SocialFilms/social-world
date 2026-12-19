// Runs automatically on Netlify every time a website form is submitted.
// It sends two emails through Resend (resend.com) for each form:
//   creator-collective (creators page): a thank-you to the creator + a copy of the application to info@socialfilms.ca
//   project-inquiry (contact page):    a thank-you to the sender  + a copy of the inquiry to info@socialfilms.ca
//   work-with-us (Let's Partner quiz):  a thank-you to the sender + a copy of their answers to info@socialfilms.ca
//   initiative-story (Initiative page, "Submit your story" quiz): same
//   sponsor-inquiry (Initiative page "Partner with us" quiz, or Funder in the Let's Partner quiz): same
//   initiative-join (homepage "Join our Initiative" quiz): same
//   funding-partner (funding-partners page, "Become a funding partner"): same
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

const SITE = "https://socialfilms.world";
const CALL = "https://calendly.com/socialfilms-ca/30min";

const wrap = (inner) => `<div style="background:#141414;padding:32px 20px;font-family:Helvetica,Arial,sans-serif;color:#fff">
  <div style="max-width:560px;margin:0 auto">
    <div style="font-weight:800;font-size:20px;letter-spacing:-.02em;color:#FFD60A">SOCIAL FILMS</div>
    ${inner}
    <p style="margin:32px 0 0;font-size:13px;color:#808080">Social Films · <a href="${SITE}" style="color:#FFD60A">socialfilms.world</a></p>
  </div></div>`;
const h1 = (t) => `<h1 style="font-size:28px;line-height:1.1;margin:24px 0 16px">${t}</h1>`;
const h2 = (t) => `<h2 style="font-size:16px;margin:28px 0 8px;color:#FFD60A">${t}</h2>`;
const p = (t) => `<p style="font-size:16px;line-height:1.6;color:#B3B3B3;margin:0 0 14px">${t}</p>`;
const a = (href, t) => `<a href="${href}" style="color:#FFD60A">${t}</a>`;
const sign = (line) => (line ? `<p style="font-size:16px;line-height:1.6;color:#fff;font-weight:700;margin:24px 0 0">${line}</p>` : "");
const row = (k, v) => `<tr><td style="padding:6px 12px 6px 0;color:#808080;vertical-align:top">${k}</td><td style="padding:6px 0">${esc(v) || "—"}</td></tr>`;

const TOPICS = {
  external: "Social Film (mission, fundraising, impact)",
  internal: "Video Data Reporting",
  archival: "Archival Editing",
  consulting: "Consulting",
  brand: "Brand partnership",
  sponsor: "Sponsorship or funding",
  initiative: "Own Your Story Program application",
  other: "Something else",
};

function creator(d, first, name) {
  const other = (d["creator-other"] || "").trim();
  const types = [].concat(d["creator-type"] || []).map((t) => (t === "Other" && other ? `Other (${other})` : t)).join(", ");
  return {
    thanks: {
      subject: `You're in the queue, ${first} 🎥`,
      html: wrap(`${h1(`Thanks for applying, ${esc(first)}!`)}
        ${p("We&rsquo;re so glad you reached out. Your application to the Social Films Creator Collective has landed safely with our team.")}
        ${h2("What happens next")}
        ${p("We review every application alongside our upcoming missions. When your skills line up with a mission, we&rsquo;ll reach out with details. Depending on the mission, opportunities are hosted or paid.")}
        ${p(`In the meantime, take a look at the stories we&rsquo;ve been telling at ${a(`${SITE}/work`, "socialfilms.world/work")}.`)}
        ${p("Questions? Just reply to this email.")}
        ${sign("Shoot with empathy.")}`),
      text: `Thanks for applying, ${first}!\n\nWe're so glad you reached out. Your application to the Social Films Creator Collective has landed safely with our team.\n\nWHAT HAPPENS NEXT\nWe review every application alongside our upcoming missions. When your skills line up with a mission, we'll reach out with details. Depending on the mission, opportunities are hosted or paid.\n\nIn the meantime, take a look at the stories we've been telling at ${SITE}/work\n\nQuestions? Just reply to this email.\n\nShoot with empathy.`,
    },
    notify: {
      subject: `New Creator Collective application: ${name || "(no name)"}`,
      html: wrap(`<h1 style="font-size:22px;margin:24px 0 12px">New Creator Collective application</h1>
        <table style="font-size:15px;line-height:1.5;color:#fff">${row("Name", name)}${row("Email", d.email)}${row("Creator type", types)}${row("Mission", d.mission)}${d.regions ? row("Where they want to film", d.regions) : ""}${row("Portfolio", d.portfolio)}${row("Instagram", d.instagram)}${row("YouTube", d.youtube)}${row("Video resume", d["video-resume"])}${row("Why join", d.why)}</table>`),
    },
  };
}

function project(d, first, name) {
  const topic = TOPICS[d.topic] || d.topic || "";
  const org = (d.org || "").trim();
  return {
    thanks: {
      subject: `Thanks for reaching out, ${first}`,
      html: wrap(`${h1(`Thanks for reaching out, ${esc(first)}!`)}
        ${p(`We&rsquo;ve received your inquiry${org ? ` from ${esc(org)}` : ""} and we&rsquo;re excited to learn more about the story you want to tell.`)}
        ${h2("What happens next")}
        ${p("Our team will read through your project goals and get back to you by email to talk next steps.")}
        ${p(`Want to talk sooner? ${a(CALL, "Book a 30-minute discovery call")} and bring your idea, rough or ready.`)}
        ${p(`In the meantime, take a look at the stories we&rsquo;ve been telling at ${a(`${SITE}/work`, "socialfilms.world/work")}.`)}
        ${p("Questions? Just reply to this email.")}`),
      text: `Thanks for reaching out, ${first}!\n\nWe've received your inquiry${org ? ` from ${org}` : ""} and we're excited to learn more about the story you want to tell.\n\nWHAT HAPPENS NEXT\nOur team will read through your project goals and get back to you by email to talk next steps.\n\nWant to talk sooner? Book a 30-minute discovery call and bring your idea, rough or ready: ${CALL}\n\nIn the meantime, take a look at the stories we've been telling at ${SITE}/work\n\nQuestions? Just reply to this email.`,
    },
    notify: {
      subject: `New project inquiry: ${name || "(no name)"}${org ? ` (${org})` : ""}`,
      html: wrap(`<h1 style="font-size:22px;margin:24px 0 12px">New project inquiry</h1>
        <table style="font-size:15px;line-height:1.5;color:#fff">${row("Name", name)}${row("Role", d.role)}${row("Email", d.email)}${row("Organization", org)}${row("Website", d.website)}${row("Regarding", topic)}${row("Timeline", d.timeline || "Not sure yet")}${row("Budget", d.budget || "Not sure yet")}${row("Project goals", d.message)}</table>`),
    },
  };
}

function quiz(d, first, name) {
  const who = (d.audience || "").trim();
  return {
    thanks: {
      subject: `Thanks for reaching out, ${first}`,
      html: wrap(`${h1(`Thanks for reaching out, ${esc(first)}!`)}
        ${p("We&rsquo;ve received your message and we&rsquo;re excited to learn more about the story you want to tell.")}
        ${h2("What happens next")}
        ${p("Our team will read through your answers and get back to you by email to talk next steps.")}
        ${p(`Want to talk sooner? ${a(CALL, "Book a 30-minute discovery call")} and bring your idea, rough or ready.`)}
        ${p(`In the meantime, take a look at the stories we&rsquo;ve been telling at ${a(`${SITE}/work`, "socialfilms.world/work")}.`)}
        ${p("Questions? Just reply to this email.")}`),
      text: `Thanks for reaching out, ${first}!\n\nWe've received your message and we're excited to learn more about the story you want to tell.\n\nWHAT HAPPENS NEXT\nOur team will read through your answers and get back to you by email to talk next steps.\n\nWant to talk sooner? Book a 30-minute discovery call and bring your idea, rough or ready: ${CALL}\n\nIn the meantime, take a look at the stories we've been telling at ${SITE}/work\n\nQuestions? Just reply to this email.`,
    },
    notify: {
      subject: `New Let's Partner inquiry: ${name || "(no name)"}${(d.org || "").trim() ? `, ${d.org.trim()}` : ""}${who ? ` (${who})` : ""}`,
      html: wrap(`<h1 style="font-size:22px;margin:24px 0 12px">New Let's Partner inquiry</h1>
        <table style="font-size:15px;line-height:1.5;color:#fff">${row("Who they are", who)}${d.help ? row("Looking for", d.help) : ""}${d["help-other"] ? row("Other details", d["help-other"]) : ""}${d.about ? row("About them", d.about) : ""}${row("Name", name)}${row("Organization", d.org)}${row("Title", d.title)}${d.website ? row("Website", d.website) : ""}${d.instagram ? row("Instagram", d.instagram) : ""}${d.youtube ? row("YouTube", d.youtube) : ""}${row("Email", d.email)}${row("Anything else", d.details)}${row("Sent from page", d.page)}</table>`),
    },
  };
}

// Thank-you email shared by the quizzes: a headline and an opening line, then the usual next steps.
function quizThanks(first, title, opening) {
  return {
    subject: title.replace(/!$/, ""),
    html: wrap(`${h1(esc(title))}
      ${p(opening)}
      ${h2("What happens next")}
      ${p("Our team will read through your answers and get back to you by email to talk next steps.")}
      ${p(`Want to talk sooner? ${a(CALL, "Book a 30-minute discovery call")}.`)}
      ${p(`In the meantime, take a look at the stories we&rsquo;ve been telling at ${a(`${SITE}/work`, "socialfilms.world/work")}.`)}
      ${p("Questions? Just reply to this email.")}`),
    text: `${title}\n\n${opening.replace(/&rsquo;/g, "'")}\n\nWHAT HAPPENS NEXT\nOur team will read through your answers and get back to you by email to talk next steps.\n\nWant to talk sooner? Book a 30-minute discovery call: ${CALL}\n\nIn the meantime, take a look at the stories we've been telling at ${SITE}/work\n\nQuestions? Just reply to this email.`,
  };
}
const withOther = (d, k) => [d[k], d[`${k}-other`] && `(${d[`${k}-other`]})`].filter(Boolean).join(" ");

function story(d, first, name) {
  const org = (d.org || "").trim();
  return {
    thanks: quizThanks(first, `Thanks for sharing your story, ${first}!`,
      `We&rsquo;ve received your submission${org ? ` for ${esc(org)}` : ""} and we&rsquo;re grateful you trusted us with the work you&rsquo;re leading.`),
    notify: {
      subject: `New Own Your Story application: ${org || name || "(no name)"}`,
      html: wrap(`<h1 style="font-size:22px;margin:24px 0 12px">New Own Your Story Program application</h1>
        <table style="font-size:15px;line-height:1.5;color:#fff">${row("Organization", org)}${row("Where", d.location)}${row("Website / social", d.website)}${row("Their story", d.story)}${row("A film would help them", withOther(d, "goals"))}${row("Funding partner in mind?", d.funding)}${d.funder ? row("Funding partner", d.funder) : ""}${row("Timeline", d.timeline)}${row("Name", name)}${row("Role", d.title)}${row("Email", d.email)}${row("Anything else", d.details)}${row("Sent from page", d.page)}</table>`),
    },
  };
}

function sponsor(d, first, name) {
  const company = (d.company || "").trim();
  const existing = !!d["partner-org"];
  const mission = !!d.mission;
  return {
    thanks: quizThanks(first, `Thanks for your interest in sponsoring a mission, ${first}!`,
      "We&rsquo;ve received your answers and we&rsquo;re excited to explore how we can bring a community story to life together."),
    notify: {
      subject: `New sponsorship inquiry: ${name || "(no name)"}${company ? ` (${company})` : ""}${mission ? `, ${d.mission.replace(/&rsquo;/g, "'")}` : ""}`,
      html: wrap(`<h1 style="font-size:22px;margin:24px 0 12px">New sponsorship inquiry</h1>
        <table style="font-size:15px;line-height:1.5;color:#fff">${row("Wants to sponsor", d["sponsor-type"])}${mission
          ? `${row("Mission", d.mission)}${row("Sponsorship tier", d.tier)}`
          : `${existing
          ? `${row("Organization", d["partner-org"])}${row("Their website / social", d["partner-website"])}${row("How they partner today", withOther(d, "relationship"))}${row("Story they'd love told", d["partner-story"])}${row("Fit with their mission", d.alignment)}`
          : `${row("Cause areas", withOther(d, "causes"))}${row("How they'd connect their brand", d.vision)}`}${row("Timeline", d.timeline)}${row("Budget", [d.budget, d["budget-amount"]].filter(Boolean).join(": "))}`}${row("Name", name)}${row("Organization / company", company)}${row("Title", d.title)}${row("Website", d.website)}${row("Email", d.email)}${row("Anything else", d.details)}${row("Sent from page", d.page)}</table>`),
    },
  };
}

function funding(d, first, name) {
  const org = (d.org || "").trim();
  const opening = `We&rsquo;ve received your details${org ? ` from ${esc(org)}` : ""} and we&rsquo;re grateful you&rsquo;re considering supporting the Own Your Story Program.`;
  const uses = "Funding partners support the Own Your Story Program as a whole: a Social Film and raw assets for each grassroots organization, a week of training on site, a filming kit the organization keeps, an online course and PDF resources, and six months of monthly video calls with grassroots leaders to answer questions and review performance data. Funding partners also receive a yearly report on how the content helped each organization.";
  const plain = (s) => s.replace(/&rsquo;/g, "'").replace(/&amp;/g, "&");
  return {
    thanks: {
      subject: `Thanks for your interest in sponsoring the program, ${first}`,
      html: wrap(`${h1(`Thank you, ${esc(first)}!`)}
        ${p(opening)}
        ${h2("How we use funds")}
        ${p(uses)}
        ${h2("What happens next")}
        ${p("Our team will read through your details and get back to you by email to talk about how we could work together.")}
        ${p(`Want to talk sooner? ${a(CALL, "Book a 30-minute call")}.`)}
        ${p(`In the meantime, take a look at the stories we&rsquo;ve been telling at ${a(`${SITE}/work`, "socialfilms.world/work")}.`)}
        ${p("Questions? Just reply to this email.")}`),
      text: `Thank you, ${first}!\n\n${plain(opening)}\n\nHOW WE USE FUNDS\n${uses}\n\nWHAT HAPPENS NEXT\nOur team will read through your details and get back to you by email to talk about how we could work together.\n\nWant to talk sooner? Book a 30-minute call: ${CALL}\n\nIn the meantime, take a look at the stories we've been telling at ${SITE}/work\n\nQuestions? Just reply to this email.`,
    },
    notify: {
      subject: `New funding partner inquiry: ${name || "(no name)"}${org ? ` (${org})` : ""}`,
      html: wrap(`<h1 style="font-size:22px;margin:24px 0 12px">New funding partner inquiry</h1>
        <table style="font-size:15px;line-height:1.5;color:#fff">${row("Name", name)}${row("Title", d.title)}${row("Email", d.email)}${row("Organization", org)}${row("Website", d.website)}${row("On behalf of", d["funder-type"])}${row("Most wants to help with", d.focus || "Wherever it's needed most")}${row("Needs a registered charity?", d.charity || "Not sure")}${row("Funding priorities", d.message)}</table>`),
    },
  };
}

function join(d, first, name) {
  const who = (d.audience || "").trim();
  const org = (d.org || "").trim();
  return {
    thanks: quizThanks(first, `Thanks for your interest in the Own Your Story Program, ${first}!`,
      "We&rsquo;ve received your answers and we&rsquo;re excited to explore how you can be part of the Own Your Story Program."),
    notify: {
      subject: `New Own Your Story Program inquiry: ${name || "(no name)"}${org ? `, ${org}` : ""}${who ? ` (${who})` : ""}`,
      html: wrap(`<h1 style="font-size:22px;margin:24px 0 12px">New Own Your Story Program inquiry</h1>
        <table style="font-size:15px;line-height:1.5;color:#fff">${row("Who they are", who)}${row("They want to", withOther(d, "interest"))}${d["work-with"] ? row("How they'd work with us", d["work-with"]) : ""}${d.funder ? row("Funder", d.funder) : ""}${d.involvement ? row("Involvement", d.involvement) : ""}${row("Project details", d.project)}${d.timeline ? row("Timeline", d.timeline) : ""}${d.budget ? row("Budget", [d.budget, d["budget-amount"]].filter(Boolean).join(": ")) : ""}${row("Name", name)}${row("Email", d.email)}${row("Organization", org)}${row("Role", d.title)}${row("Website", d.website)}${row("Instagram", d.instagram)}${row("YouTube", d.youtube)}${row("Sent from page", d.page)}</table>`),
    },
  };
}

const FORMS = { "creator-collective": creator, "project-inquiry": project, "work-with-us": quiz, "initiative-story": story, "sponsor-inquiry": sponsor, "initiative-join": join, "funding-partner": funding };

export const handler = async (event) => {
  const { payload } = JSON.parse(event.body || "{}");
  const build = payload && FORMS[payload.form_name];
  if (!build) return { statusCode: 200, body: "skip" };

  const key = process.env.RESEND_API_KEY;
  if (!key) { console.warn("RESEND_API_KEY is not set, so no emails were sent"); return { statusCode: 200, body: "no key" }; }

  const from = process.env.FROM_EMAIL || "Social Films <info@socialfilms.ca>";
  const notify = process.env.NOTIFY_EMAIL || "info@socialfilms.ca";
  const d = payload.data || {};
  const name = (d.name || "").trim();
  const first = name.split(/\s+/)[0] || "there";
  const mail = build(d, first, name);

  if (d.email) await send(key, { from, to: d.email, reply_to: notify, ...mail.thanks });
  await send(key, { from, to: notify, reply_to: d.email || undefined, ...mail.notify });

  return { statusCode: 200, body: "sent" };
};
