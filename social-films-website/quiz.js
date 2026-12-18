/* Social Films — pop-up quizzes.
   Any link or button with data-quiz-open opens one:
     data-quiz-open            "Let's Partner" quiz (add data-quiz-start="other" to jump to "Someone else")
     data-quiz-open="story"    grassroots "Submit your story" quiz (Initiative page)
     data-quiz-open="sponsor"  funders & brands "Sponsor a community film" quiz (Initiative page)
     data-quiz-open="initiative"  "Join our Initiative" quiz (homepage Initiative section)
   Answers are saved by Netlify Forms (forms "work-with-us", "initiative-story", "sponsor-inquiry", "initiative-join");
   a server function sends the thank-you emails. Every field a quiz sends must also be listed in the
   hidden form of the same name (index.html / initiative.html), or Netlify drops it.
   Icons from Lucide (lucide.dev), ISC licence. */
(function () {
  "use strict";
  var openers = document.querySelectorAll("[data-quiz-open]");
  if (!openers.length || !window.HTMLDialogElement) return;   // without <dialog> support the links just work as normal links

  var ICON = {
    grassroots: '<path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    nonprofit: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    business: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    creator: '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    funder: '<circle cx="12" cy="12" r="10"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 18V6"/>',
    other: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
    sparkle: '<path d="M11.5 3.5 13 8l4.5 1.5L13 11l-1.5 4.5L10 11 5.5 9.5 10 8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    mission: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>'
  };
  function svg(name, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 22) + '" height="' + (size || 22) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + "</svg>"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function first() { return (a.name || "").trim().split(/\s+/)[0]; }
  function is(k, v) { return function () { return a[k] === v; }; }
  function starts(k, v) { return function () { return (a[k] || "").indexOf(v) === 0; }; }
  // Adds a condition to a list of steps (keeping each step's own condition too).
  function only(cond, list) {
    return list.map(function (s) {
      var own = s.when;
      return Object.assign({}, s, { when: function () { return cond() && (!own || own()); } });
    });
  }

  /* ---------- Questions ----------
     type "pick"   one answer; moves on as soon as it's chosen
     type "multi"  checkboxes; other:true makes the last option reveal a text box ("<key>-other")
     type "fields" one or more text boxes; a box with req:true must be filled in
     type "card"   a message with buttons
     when: the question only shows if this returns true */
  // What each audience can choose in "Let's Partner" (taken from the services on each audience page).
  // "Something else" opens a "Please tell us more" box.
  var HELP = {
    grassroots: { q: "What can we support you with?", sub: "We support grassroots leaders through pro bono projects, funded by your existing funding partners or the Social Films Initiative.",
      opts: ["Social Films: bite-size documentaries", "Becoming an ally of the Social Films Initiative", "Content marketing training & resources", "A specific project or campaign", "I just want to connect"] },
    nonprofit: { q: "What are you looking for?", sub: "Choose all that apply.",
      opts: ["Social Films: bite-size documentaries for your mission, fundraising or impact", "Video data reporting for your board, funders and stakeholders", "Short-form content", "Content banks: high-res drone and camera stills and footage for your campaigns", "Archival editing of footage you already have", "Training & consulting so your team can tell its own stories", "Sponsoring a community film through the Initiative", "Something else"] },
    business: { q: "What can we create for you?", sub: "Choose all that apply.",
      opts: ["Social Films: bite-size documentaries that put your brand front and centre", "Short-form & social content", "Paid ads", "Brand voices: on-screen talent & voice-overs", "A community campaign with grassroots partners", "Content banks: high-res drone and camera stills and footage for your campaigns", "Archival editing of footage you already have", "Consulting & training for your team", "Something else"] }
  };
  var TIMELINE = ["As soon as possible", "In the next 3 months", "In 3 to 6 months", "In 6 months or more", "Flexible / not sure yet"];

  var NAME = { type: "fields", q: "What&rsquo;s your name?", fields: [{ k: "name", label: "Your name", req: true, ac: "name", ph: "First and last name" }] };
  // Organization name is required for nonprofits and businesses, optional for grassroots leaders and "Someone else".
  var ORG_LABEL = { business: "Company name", nonprofit: "Organization name", grassroots: "Organization or group name (optional)" };
  function orgRequired() { return a.audience === "business" || a.audience === "nonprofit"; }
  var TITLE = { type: "fields", q: function () { return "Nice to meet you, " + esc(first()) + "."; },
    sub: function () { return orgRequired() ? "Where do you work? Your title is optional, but it helps us bring the right people to the conversation." : "Both optional, but they help us bring the right people to the conversation."; },
    fields: [{ k: "org", label: function () { return ORG_LABEL[a.audience] || "Organization or company (optional)"; }, req: orgRequired, ac: "organization" },
      { k: "title", label: "Your title (optional)", ac: "organization-title", ph: "e.g. Executive Director" }] };
  var EMAIL = { type: "fields", q: "Where can we reach you?", sub: "We&rsquo;ll only use this to reply to you.", fields: [{ k: "email", label: "Email", type: "email", req: true, ac: "email", ph: "you@example.com" }] };
  var DETAILS = { type: "fields", q: "Anything else we should know?", sub: "Optional: goals, key dates, links, anything that helps.",
    fields: [{ k: "details", label: "Additional information", type: "textarea", ph: "Share as much or as little as you like" }] };

  var SOCIALS = { type: "fields", q: "Where can we see your work?", sub: "Optional. Share your website, Instagram or YouTube so we can get to know you.",
    fields: [{ k: "website", label: "Website (optional)", ac: "url", ph: "yourwebsite.com" }, { k: "instagram", label: "Instagram (optional)", ph: "@handle or link" }, { k: "youtube", label: "YouTube (optional)", ph: "Channel link" }] };

  var BUDGET = { type: "pick", key: "budget", q: "Do you have a budget in mind?", sub: "This helps us shape the right proposal for you.",
    opts: ["Yes, I have a budget in mind", "I&rsquo;d like a recommendation", "Not sure yet"] };
  var BUDGET_AMOUNT = { type: "fields", when: starts("budget", "Yes"), q: "What&rsquo;s your approximate budget?", sub: "A rough number or range is fine.",
    fields: [{ k: "budget-amount", label: "Approximate budget", req: true, ph: "Amount and currency" }] };
  var CREATOR_CARD = { type: "card", when: is("audience", "creator"), q: "Join the Creator Collective!",
    text: "Content for good. Our Creator Collective unites like-minded creators who want to travel and produce content for impact.",
    go: "creators.html", goLabel: "Explore the Creator Collective" };

  // Funders & brands: sponsor a community film
  var EXISTING = starts("sponsor-type", "An organization"), ALLY = starts("sponsor-type", "One of"), MISSION = starts("sponsor-type", "An upcoming");
  function notMission() { return !MISSION(); }
  var MISSIONS = [
    { v: "Behind every summit, a community", desc: "Nepal" },
    { v: "The guardians of the wild", desc: "South Africa" },
    { v: "Safe futures", desc: "Vietnam" },
    { v: "I&rsquo;m open to any mission", desc: "We&rsquo;ll suggest the best fit." }
  ];
  var SPONSOR = [
    { type: "pick", key: "sponsor-type", q: "Who would you like to sponsor?",
      opts: [
        { v: "An upcoming mission", icon: "mission", desc: "Choose one of our upcoming missions." },
        { v: "An organization I already support", icon: "handshake", desc: "Nominate a nonprofit or grassroots group you already partner with." },
        { v: "One of Social Films' trusted allies", icon: "sparkle", desc: "We&rsquo;ll introduce you to a community organization that fits your mission." },
        { v: "I want to become a funding partner", icon: "funder", desc: "Support the Initiative as a whole, not one single mission.", go: "funding-partners.html" }
      ] },
    // ...an upcoming mission
    { type: "pick", key: "mission", when: MISSION, q: "Which mission would you like to sponsor?", opts: MISSIONS },
    { type: "pick", key: "tier", when: MISSION, q: "Which sponsorship tier are you most interested in?", opts: [
      { v: "The Amplifier", desc: "Share the story: added as a collaborator on social posts, with your brand mentioned in the content." },
      { v: "The Changemaker", desc: "Own the story too: everything in The Amplifier, plus raw B-roll clips, master files and usage rights for organic content." },
      { v: "The Co-Creator", desc: "Shape the story: everything in The Changemaker, plus usage rights for paid ads and a hands-on role shaping the story and storyboard." },
      { v: "Not sure yet", desc: "We&rsquo;ll help you choose." }] },
    // ...an organization they already support
    { type: "fields", when: EXISTING, q: "Which organization would you like to sponsor?",
      fields: [{ k: "partner-org", label: "Organization name", req: true }, { k: "partner-website", label: "Website or social media (optional)", ph: "Their website or @handle" }] },
    { type: "multi", key: "relationship", when: EXISTING, other: true, q: "How do you partner with them today?", sub: "Choose all that apply.",
      opts: ["We fund them through grants or donations", "Corporate sponsorship", "Employee volunteering or giving", "In-kind or product donations", "Program or service partnership", "Board or advisory connection", "Personal connection", "Something else"] },
    { type: "fields", when: EXISTING, q: "What story would you love to see them tell?",
      sub: "For example: the people they serve, a program you help fund, or the difference your partnership has made. Rough ideas are welcome.",
      fields: [{ k: "partner-story", label: "The story", type: "textarea", req: true, ph: "A few sentences is perfect" }] },
    { type: "fields", when: EXISTING, q: "How does this project fit your own mission and priorities?",
      sub: "For example: community investment goals, impact or ESG reporting, employee engagement, or an upcoming campaign.",
      fields: [{ k: "alignment", label: "Mission fit", type: "textarea", req: true, ph: "A few sentences is perfect" }] },
    // ...one of our trusted allies
    { type: "multi", key: "causes", when: ALLY, grid: true, other: true, q: "What kind of community work would you like to support?",
      sub: "Choose the cause areas that best fit your mission and brand.",
      opts: ["Humanitarian aid", "Climate & environment", "Housing & homelessness", "Health & wellbeing", "Mental health", "Food security", "Education & youth", "Gender equity", "Indigenous-led initiatives", "Refugees & newcomers", "Arts & culture", "Something else"] },
    { type: "fields", when: ALLY, q: "How would you like to connect your brand to community work?",
      sub: "Tell us about your own initiatives and priorities, and how you&rsquo;d like your content to tie in. For example: a mobile healthcare provider exploring how housing affects health in rural communities, or a foundation bringing its climate funding to life through local stories.",
      fields: [{ k: "vision", label: "Your idea", type: "textarea", req: true, ph: "A few sentences is perfect" }] },
  ].concat(only(notMission, [
    // organization or trusted ally (missions already have their own dates)
    { type: "pick", key: "timeline", q: "When would you like the project to happen?", sub: "If it&rsquo;s tied to a date or event, you can add it at the end.", opts: TIMELINE },
    BUDGET, BUDGET_AMOUNT
  ]), [
    // everyone
    NAME,
    { type: "fields", q: function () { return "Nice to meet you, " + esc(first()) + ". Where do you work?"; },
      fields: [{ k: "company", label: "Organization or company", req: true, ac: "organization" }, { k: "title", label: "Your title (optional)", ac: "organization-title", ph: "e.g. Head of Community Impact" }, { k: "website", label: "Website (optional)", ac: "url", ph: "yourwebsite.com" }] },
    EMAIL, DETAILS
  ]);

  // Grassroots: submit your story
  var STORY = [
    { type: "fields", q: "Tell us about your organization",
      fields: [{ k: "org", label: "Organization name", req: true, ac: "organization" },
        { k: "location", label: "Where does your community work happen?", req: true, ph: "City, region or country" },
        { k: "website", label: "Website or social media (optional)", ph: "Your website or @handle" }] },
    { type: "fields", q: "What&rsquo;s your story?", sub: "What community work are you leading, who does it serve, and why does it matter? A few sentences is perfect.",
      fields: [{ k: "story", label: "Your story", type: "textarea", req: true, ph: "Tell us in your own words" }] },
    { type: "multi", key: "goals", other: true, q: "What would you like a film to help you do?", sub: "Choose all that apply.",
      opts: ["Reach new funders or donors", "Grow awareness of our work", "Recruit volunteers or members", "Advocate for change", "Show our impact to partners and community", "Something else"] },
    { type: "pick", key: "funding", q: "Do you have a funding partner in mind?",
      sub: "Our pro bono projects are funded by an organization&rsquo;s existing funding partners or by the Social Films Initiative.",
      opts: ["Yes, we have a funder in mind", "Maybe, we know someone we could ask", "No, we&rsquo;d need support from the Initiative", "Not sure yet"] },
    { type: "fields", when: function () { return /^(Yes|Maybe)/.test(a.funding || ""); }, q: "Who&rsquo;s the funding partner?", sub: "Optional. Share their name and how you work together.",
      fields: [{ k: "funder", label: "Funding partner", ph: "e.g. a foundation, local business or community fund" }] },
    { type: "pick", key: "timeline", q: "When would you like to get started?", sub: "If it&rsquo;s tied to a date or event, you can add it at the end.", opts: TIMELINE },
    NAME,
    { type: "fields", q: function () { return "Nice to meet you, " + esc(first()) + ". What&rsquo;s your role" + (a.org ? " at " + esc(a.org) : "") + "?"; },
      sub: "Optional, but it helps us bring the right people to the conversation.",
      fields: [{ k: "title", label: "Your role", ac: "organization-title", ph: "e.g. Founder, Coordinator" }] },
    EMAIL, DETAILS
  ];

  // "Let's Partner": who are you?
  var AUDIENCES = [
    { v: "grassroots", label: "Grassroots leader", icon: "grassroots" },
    { v: "nonprofit", label: "Nonprofit, NGO or foundation", icon: "nonprofit" },
    { v: "business", label: "Business or brand", icon: "business" },
    { v: "creator", label: "Creator", icon: "creator" },
    { v: "funder", label: "Funder", icon: "funder" },
    { v: "other", label: "Someone else", icon: "other" }
  ];
  function general() { return !!a.audience && a.audience !== "creator" && a.audience !== "funder"; }
  var PARTNER = [
    { type: "pick", key: "audience", grid: true, q: "Who are you?", sub: "Answer a few quick questions and we&rsquo;ll point you in the right direction. It takes about a minute.", opts: AUDIENCES },
    CREATOR_CARD,
    { type: "card", when: is("audience", "funder"), q: "Interested in becoming a funding partner?",
      text: "Our pro bono work for grassroots organizations is funded through the Social Films Initiative. By sponsoring the Initiative, you fund documentaries for frontline community organizations, either a cause you already support or one of our trusted allies, plus training and resources for grassroots leaders.",
      next: "Let&rsquo;s get started", go: "initiative.html", goLabel: "Explore the Initiative" },
    // Brands, nonprofits & foundations: marketing assets, or sponsoring the Initiative (that option opens the Initiative page)
    { type: "pick", key: "collab", when: function () { return a.audience === "business" || a.audience === "nonprofit"; }, q: "How can we collaborate?", opts: function () { return [
      { v: a.audience === "business" ? "I need marketing assets for my brand" : "I need marketing assets for my organization", icon: "sparkle" },
      { v: "I want to sponsor the Social Films Initiative", label: 'I want to sponsor the <span class="quiz-link">Social Films Initiative</span>', icon: "handshake", go: "initiative.html#get-involved" }]; } },
    { type: "multi", key: "help", when: function () { return !!HELP[a.audience]; }, other: true, otherPh: "What do you have in mind?",
      q: function () { return HELP[a.audience].q; }, sub: function () { return HELP[a.audience].sub; }, opts: function () { return HELP[a.audience].opts; } },
    { type: "fields", when: is("audience", "other"), q: "Tell us about yourself", sub: "Who are you, and why are you reaching out?",
      fields: [{ k: "about", label: "About you", type: "textarea", req: true, ph: "A few sentences is perfect" }] }
  ].concat(only(is("audience", "funder"), SPONSOR), only(general, [NAME, TITLE]), only(function () { return !!HELP[a.audience]; }, [SOCIALS]), only(general, [EMAIL, DETAILS]));


  // Social Films Initiative: "Join our Initiative" (homepage Initiative section)
  var INI_AUDIENCES = [
    { v: "grassroots", label: "Grassroots organization", icon: "grassroots" },
    { v: "nonprofit", label: "Nonprofit, NGO or foundation", icon: "nonprofit" },
    { v: "funder", label: "Funder", icon: "funder" },
    { v: "brand", label: "Brand or business", icon: "business" },
    { v: "creator", label: "Creator", icon: "creator" }
  ];
  var GR = is("audience", "grassroots"), NP = is("audience", "nonprofit"), FU = is("audience", "funder"), BR = is("audience", "brand");
  function backer() { return NP() || FU() || BR(); }
  function joining() { return !!a.audience && a.audience !== "creator"; }
  function wants(t) { return (a.interest || []).some(function (v) { return v.indexOf(t) === 0; }); }
  var INITIATIVE = [
    { type: "pick", key: "audience", grid: true, q: "Join the Social Films Initiative",
      sub: "The Initiative funds bite-size documentaries for frontline community organizations, plus training and resources for grassroots leaders. Tell us who you are and we&rsquo;ll find the right way to work together.",
      opts: INI_AUDIENCES },
    CREATOR_CARD,
    // grassroots organizations
    { type: "multi", key: "interest", when: GR, q: "I want to&hellip;", sub: "Choose all that apply.",
      opts: ["Nominate my organization or a partner for a Social Film", "Join your list of trusted allies"] },
    { type: "pick", key: "work-with", when: GR, q: "How would you like to work with us?", opts: [
      { v: "Directly, through a pro bono project", desc: "Supported by the Social Films Initiative." },
      { v: "Collaboratively, through one of our existing funders", desc: "We bring in a funder who already supports our work." }] },
    { type: "fields", when: function () { return GR() && (a["work-with"] || "").indexOf("Collab") === 0; }, q: "Which funder would you like to involve?",
      sub: "Optional. Share their name and how they support your work.",
      fields: [{ k: "funder", label: "Funder", ph: "e.g. a foundation, local business or community fund" }] },
    { type: "fields", when: GR,
      q: function () { return wants("Nominate") ? "Why do you want this film made?" : "Tell us about your community work"; },
      sub: function () { return wants("Nominate")
        ? "An impactful Social Film starts with a clear mission, current initiatives building toward long-term impact, and community members ready to share their story. Tell us about yours."
        : "What work are you leading, who does it serve, and why does it matter?"; },
      fields: [{ k: "project", label: "Project details", type: "textarea", req: true, ph: "A few sentences is perfect" }] },
    // nonprofits, NGOs and foundations
    { type: "multi", key: "interest", when: NP, other: true, q: "I want to&hellip;", sub: "Choose all that apply.",
      opts: ["Sponsor a Social Film for my organization or an existing partner", "Fund the Initiative as a funding partner", "Sponsor a mission that resonates with our mission", "Connect with grassroots leaders", "Something else"] },
    // funders
    { type: "multi", key: "interest", when: FU, other: true, q: "I want to&hellip;", sub: "Choose all that apply.",
      opts: ["Sponsor a Social Film for an organization I already support", "Fund a Social Film for one of your trusted allies", "Fund the Initiative as a funding partner", "Sponsor an upcoming mission", "Something else"] },
    // brands and businesses
    { type: "multi", key: "interest", when: BR, other: true, q: "I want to&hellip;", sub: "Choose all that apply.",
      opts: ["Sponsor a Social Film for a community organization we support", "Fund the Initiative as a funding partner", "Sponsor a mission that fits our brand", "Support a mission with gear, travel or accommodation", "Connect our team with grassroots leaders", "Something else"] },
    // both
    { type: "pick", key: "involvement", when: backer, q: "How involved would you like to be?", sub: "Choose what fits you best.", opts: function () {
      return [
        { v: "Hands-on partner", desc: BR() ? "Help shape the story, storyboard and how your brand appears, side by side with our team." : "Help shape the story, storyboard and key messages, side by side with our team." },
        { v: "Supportive sponsor", desc: "Set the goals so the film " + (BR() ? "aligns with your brand" : FU() ? "reflects what matters to you" : "aligns with your mission") + ", then let the community and our team lead the creative." },
        { v: BR() ? "Funding or in-kind only" : "Funding only", desc: BR() ? "Provide funding, gear, travel or accommodation with no creative input. We&rsquo;ll take it from there." : "Fund our Initiative with no creative or technical input. We&rsquo;ll take it from there." }];
    } },
    { type: "fields", when: NP, q: "Tell us about the impact you&rsquo;d like to support",
      sub: "For example: the communities or cause areas you focus on, an organization you&rsquo;d like to sponsor, or the change you hope to see.",
      fields: [{ k: "project", label: "Project details", type: "textarea", req: true, ph: "A few sentences is perfect" }] },
    { type: "fields", when: FU, q: "What kind of impact would you like to fund?",
      sub: "For example: a cause area you care about, an organization you&rsquo;d like to sponsor, or the change you hope to see.",
      fields: [{ k: "project", label: "Project details", type: "textarea", req: true, ph: "A few sentences is perfect" }] },
    { type: "fields", when: BR, q: "How would your brand like to be part of a mission?",
      sub: "For example: an outdoor gear brand equipping a mission crew, a hotel hosting the team, an airline flying them there, or an insurer supporting a community health story.",
      fields: [{ k: "project", label: "Project details", type: "textarea", req: true, ph: "A few sentences is perfect" }] }
  ].concat(only(backer, [
    { type: "pick", key: "timeline", q: "When would you like to get involved?", opts: TIMELINE }, BUDGET, BUDGET_AMOUNT
  ]), only(joining, [
    { type: "fields", q: "Almost done. Tell us about you.",
      fields: [{ k: "name", label: "Full name", req: true, ac: "name" },
        { k: "email", label: "Email", type: "email", req: true, ac: "email", ph: "you@example.com" },
        { k: "org", label: function () { return BR() ? "Company name" : FU() ? "Organization or foundation (optional)" : "Organization name"; }, req: function () { return !FU(); }, ac: "organization" },
        { k: "title", label: "Your role (optional)", ac: "organization-title" }] },
    SOCIALS
  ]));

  var FLOWS = {
    partner: { steps: PARTNER, form: function () { return a.audience === "funder" ? "sponsor-inquiry" : "work-with-us"; } },
    story: { steps: STORY, form: function () { return "initiative-story"; }, thanks: "We&rsquo;ve received your story" },
    sponsor: { steps: SPONSOR, form: function () { return "sponsor-inquiry"; } },
    initiative: { steps: INITIATIVE, form: function () { return "initiative-join"; } }
  };
  var HASH = { "#work-with-us": "partner", "#submit-your-story": "story", "#sponsor-a-film": "sponsor", "#join-our-mission": "initiative" };

  /* ---------- How the quiz runs ---------- */
  var flowName = "", a = {}, stepIx = 0, steps = [], sending = false, done = false;

  var dlg = document.createElement("dialog");
  dlg.className = "quiz";
  dlg.setAttribute("aria-labelledby", "quiz-q");
  dlg.innerHTML =
    '<div class="quiz-bar" aria-hidden="true"><span></span></div>' +
    '<div class="quiz-top"><button type="button" class="quiz-back" aria-label="Back">' + svg("back", 20) + '<span>Back</span></button>' +
    '<button type="button" class="quiz-x" aria-label="Close">' + svg("close", 22) + "</button></div>" +
    '<div class="quiz-body" aria-live="polite"></div>';
  document.body.appendChild(dlg);
  var body = dlg.querySelector(".quiz-body"), bar = dlg.querySelector(".quiz-bar span"), back = dlg.querySelector(".quiz-back");

  function val(x) { return typeof x === "function" ? x() : x; }
  function flow() {
    var s = FLOWS[flowName].steps.filter(function (st) { return !st.when || st.when(); });
    return done ? s.concat({ type: "done" }) : s;
  }
  function optsOf(st) { return val(st.opts).map(function (o) { return typeof o === "string" ? { v: o } : o; }); }
  function otherOf(st) { var o = optsOf(st), last = o[o.length - 1].v; return st.other && /^(Other|Something else)$/.test(last) ? last : ""; }   // only "Something else" opens the text box
  function chosen(st) {   // checkbox answers, ignoring any left over from another branch
    var ok = optsOf(st).map(function (o) { return o.v; });
    return (a[st.key] || []).filter(function (v) { return ok.indexOf(v) > -1; });
  }
  function isLast() { return !done && stepIx === steps.length - 1 && steps[stepIx].type !== "card"; }
  function plain(s) { return String(s).replace(/&rsquo;/g, "’").replace(/&amp;/g, "&"); }

  function render(dir) {
    steps = flow();
    var st = steps[stepIx], html = "";
    var total = Math.max(steps.length - (done ? 1 : 0), (flowName === "partner" || flowName === "initiative") && !a.audience ? 6 : 1);
    bar.style.width = Math.round((Math.min(stepIx, total) / total) * 100) + "%";
    back.hidden = stepIx === 0 || st.type === "done";

    if (st.type === "pick") {
      html = head(val(st.q), val(st.sub)) + '<div class="quiz-opts' + (st.grid ? " quiz-opts--grid" : "") + '">' + optsOf(st).map(function (o) {
        var tag = o.go ? '<a class="quiz-opt" href="' + o.go + '" data-go>' : '<button type="button" class="quiz-opt' + (a[st.key] === o.v ? " is-on" : "") + '" data-pick="' + esc(o.v) + '">';
        return tag +
          (o.icon ? '<span class="quiz-ic">' + svg(o.icon) + "</span>" : "") +
          "<span>" + (o.label || o.v) + (o.desc ? '<small class="quiz-desc">' + o.desc + "</small>" : "") + "</span>" + (o.go ? "</a>" : "</button>");
      }).join("") + "</div>";
    } else if (st.type === "multi") {
      var on = chosen(st), oth = otherOf(st);
      html = head(val(st.q), val(st.sub)) + '<div class="quiz-opts' + (st.grid ? " quiz-opts--grid" : "") + '" role="group" aria-labelledby="quiz-q">' + optsOf(st).map(function (o) {
        var isOn = on.indexOf(o.v) > -1;
        return '<button type="button" class="quiz-opt quiz-opt--check' + (isOn ? " is-on" : "") + '" aria-pressed="' + isOn + '" data-multi="' + esc(o.v) + '"><span class="quiz-box">' + svg("check", 16) + "</span><span>" + esc(o.v) + "</span></button>";
      }).join("") + "</div>" +
        (st.other ? '<label class="quiz-field quiz-other"' + (on.indexOf(oth) > -1 ? "" : " hidden") + '><span>Please tell us more</span><textarea rows="3" data-k="' + st.key + '-other" placeholder="' + (st.otherPh || "") + '">' + esc(a[st.key + "-other"] || "") + "</textarea></label>" : "") +
        actions(isLast() ? "Send" : "Continue");
    } else if (st.type === "fields") {
      var many = st.fields.length > 1;
      html = head(val(st.q), val(st.sub)) + st.fields.map(function (f) {
        var attrs = ' data-k="' + f.k + '"' + (val(f.req) ? " required" : "") + (f.ac ? ' autocomplete="' + f.ac + '"' : "") + ' placeholder="' + esc(f.ph || "") + '"';
        var input = f.type === "textarea" ? '<textarea rows="5"' + attrs + ">" + esc(a[f.k] || "") + "</textarea>"
          : '<input type="' + (f.type || "text") + '"' + (f.type === "email" ? ' inputmode="email"' : "") + attrs + ' value="' + esc(a[f.k] || "") + '">';
        return '<label class="quiz-field"><span' + (many ? "" : ' class="sr"') + ">" + val(f.label) + "</span>" + input + "</label>" +
          (f.type === "email" ? '<p class="quiz-err quiz-email-err" hidden>Please enter a valid email address.</p>' : "");
      }).join("") +
        (isLast() ? '<p class="quiz-err quiz-send-err" hidden>Something went wrong sending your answers. Please try again, or email <a href="mailto:info@socialfilms.ca">info@socialfilms.ca</a>.</p>' : "") +
        actions(isLast() ? "Send" : "Continue");
    } else if (st.type === "card") {
      html = head(st.q, st.text) + '<div class="quiz-actions">' +
        (st.next ? '<button type="button" class="quiz-next" data-next>' + st.next + '</button><a class="quiz-skip" href="' + st.go + '">' + st.goLabel + "</a>"
          : '<a class="quiz-next" href="' + st.go + '">' + st.goLabel + "</a>") + "</div>";
    } else if (st.type === "done") {
      html = '<div class="quiz-done"><span class="quiz-ic quiz-ic--big">' + svg("check", 30) + "</span>" +
        head("Thanks, " + esc(first()) + "!", (FLOWS[flowName].thanks || "We&rsquo;ve received your answers") + " and sent a confirmation to " + esc(a.email) + ". Our team will get back to you soon.") +
        '<div class="quiz-actions"><a class="quiz-next" href="https://calendly.com/socialfilms-ca/30min" target="_blank" rel="noopener">Book a discovery call</a><button type="button" class="quiz-skip" data-close>Close</button></div></div>';
    }
    body.innerHTML = html;
    body.className = "quiz-body" + (dir ? " quiz-in-" + dir : "");
    var focus = body.querySelector("input, textarea:not(.quiz-other textarea)") || body.querySelector(".quiz-opt.is-on, .quiz-opt") || body.querySelector(".quiz-next");
    if (focus) setTimeout(function () { focus.focus({ preventScroll: true }); }, 30);
    validate();
  }
  function head(q, sub) { return '<h2 id="quiz-q" class="quiz-q">' + q + "</h2>" + (sub ? '<p class="quiz-sub">' + sub + "</p>" : ""); }
  function actions(label) { return '<div class="quiz-actions"><button type="button" class="quiz-next" data-next>' + label + '</button><span class="quiz-hint">or press Enter &#x21B5;</span></div>'; }
  function filled(k) { return !!(a[k] || "").trim(); }

  function validate() {
    var next = body.querySelector("[data-next]"), st = steps[stepIx]; if (!next || !st) return;
    var ok = true;
    if (st.type === "multi") { var on = chosen(st); ok = on.length > 0 && (on.indexOf(otherOf(st)) < 0 || filled(st.key + "-other")); }
    if (st.type === "fields") {
      ok = st.fields.every(function (f) { return !val(f.req) || filled(f.k); });
      if (!isLast() && st.fields.every(function (f) { return !val(f.req); })) next.textContent = st.fields.some(function (f) { return filled(f.k); }) ? "Continue" : "Skip";
    }
    next.disabled = !ok || sending;
  }
  function go(n) { stepIx = Math.max(0, stepIx + n); render(n > 0 ? "next" : "back"); }
  function advance() {
    var next = body.querySelector("[data-next]");
    if (next && next.disabled) return;
    var mail = body.querySelector("input[type=email]");
    if (mail && (!mail.checkValidity() || !/\S+@\S+\.\S+/.test(a.email || ""))) { body.querySelector(".quiz-email-err").hidden = false; mail.focus(); return; }
    if (isLast()) { send(); return; }
    go(1);
  }

  function send() {
    sending = true; validate();
    body.querySelector("[data-next]").textContent = "Sending…";
    var data = { "form-name": FLOWS[flowName].form(), "sf-hp-check": "" };
    flow().forEach(function (st) {   // only answers to the questions this person actually saw
      if (st.type === "pick") { var o = optsOf(st).filter(function (x) { return x.v === a[st.key]; })[0]; data[st.key] = o ? plain(o.label || o.v) : ""; }
      if (st.type === "multi") { var on = chosen(st); data[st.key] = on.map(plain).join("; "); if (st.other && on.indexOf(otherOf(st)) > -1) data[st.key + "-other"] = a[st.key + "-other"] || ""; }
      if (st.type === "fields") st.fields.forEach(function (f) { data[f.k] = a[f.k] || ""; });
    });
    data.page = location.pathname;
    fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data).toString() })
      .then(function (r) { if (!r.ok) throw new Error(r.status); sending = false; done = true; stepIx = flow().length - 1; render("next"); })
      .catch(function () { sending = false; render(); body.querySelector(".quiz-send-err").hidden = false; });
  }

  body.addEventListener("click", function (e) {
    var t = e.target.closest("button, a"); if (!t) return;
    var st = steps[stepIx];
    if (t.hasAttribute("data-pick")) {
      a[st.key] = t.getAttribute("data-pick");
      body.querySelectorAll("[data-pick]").forEach(function (b) { b.classList.toggle("is-on", b === t); });
      setTimeout(function () { go(1); }, 180);
    } else if (t.hasAttribute("data-multi")) {
      var v = t.getAttribute("data-multi"), list = a[st.key] = chosen(st), i = list.indexOf(v);
      if (i > -1) list.splice(i, 1); else list.push(v);
      t.classList.toggle("is-on", i < 0); t.setAttribute("aria-pressed", i < 0);
      if (st.other && v === otherOf(st)) { var o = body.querySelector(".quiz-other"); o.hidden = i > -1; if (i < 0) o.querySelector("textarea").focus(); }
      validate();
    } else if (t.hasAttribute("data-next")) advance();
    else if (t.hasAttribute("data-close")) close();
    else if (t.hasAttribute("data-go")) close();
  });
  body.addEventListener("input", function (e) {
    var k = e.target.dataset.k; if (!k) return;
    a[k] = e.target.value;
    var err = body.querySelector(".quiz-email-err"); if (err && k === "email") err.hidden = true;
    validate();
  });
  body.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || e.shiftKey) return;
    if (e.target.tagName === "TEXTAREA" && !(e.metaKey || e.ctrlKey)) return;   // Enter makes a new line in long answers; Cmd/Ctrl+Enter continues
    if (e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") return;
    e.preventDefault();
    var boxes = [].slice.call(body.querySelectorAll(".quiz-field input")), i = boxes.indexOf(e.target);
    if (i > -1 && i < boxes.length - 1) boxes[i + 1].focus();   // with several boxes, Enter moves to the next one
    else advance();
  });
  back.addEventListener("click", function () { go(-1); });
  dlg.querySelector(".quiz-x").addEventListener("click", close);
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });   // click outside the panel
  dlg.addEventListener("close", function () { document.documentElement.classList.remove("quiz-open"); });

  function open(name, start) {
    name = FLOWS[name] ? name : "partner";
    if (done || name !== flowName) { a = {}; stepIx = 0; done = false; }   // a finished quiz, or a different one, starts fresh
    flowName = name;
    if (start && name === "partner" && AUDIENCES.some(function (o) { return o.v === start; })) { a.audience = start; stepIx = 1; }
    else if (name === "partner") stepIx = 0;   // a plain "Let's Partner" button always opens on "Who are you?" (earlier answers are kept)
    if (name === "sponsor" && start && MISSIONS.some(function (o) { return o.v === start; })) {   // "Sponsor this mission" skips to the tier question
      a["sponsor-type"] = "An upcoming mission"; a.mission = start;
      stepIx = flow().map(function (s) { return s.key; }).indexOf("tier");
    }
    document.documentElement.classList.add("quiz-open");
    dlg.showModal(); render();
  }
  function close() { dlg.close(); }

  openers.forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); open(el.getAttribute("data-quiz-open"), el.getAttribute("data-quiz-start")); });
  });
  if (HASH[location.hash]) open(HASH[location.hash]);
})();
