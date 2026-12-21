/**
 * Static site generator. Usage:  node build.js
 * Reads config.js and writes a complete SEO-ready website into /dist.
 * Anything placed in /public is copied as-is into /dist (images, favicon, etc).
 */
const fs = require("fs");
const path = require("path");
const C = require("./config.js");

const OUT = path.join(__dirname, "dist");
const { company: CO, design: D, rental: R, forms: F } = C;
const today = new Date().toISOString().slice(0, 10);
const year = new Date().getFullYear();

/* ---------------------------- helpers ---------------------------- */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const money = (n) => R.currency + Number(n).toLocaleString("en-IN");
const cut = (s, n) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");
const abs = (p) => CO.domain + p;
const ceil = Math.ceil;
const full = (a) => [a.street, a.locality, a.city, a.region, a.postalCode].filter(Boolean).join(", ");
const wa = (msg) => `https://wa.me/${CO.whatsappNumber}?text=${encodeURIComponent(msg || CO.whatsappMessage)}`;
const minRate = (v) => Math.min(...v.models.map((m) => m.perKm));
const maxRate = (v) => Math.max(...v.models.map((m) => m.perKm));
const seatRange = (v) => { const s = v.models.map((m) => m.seats); return `${Math.min(...s)} to ${Math.max(...s)} seater`; };

const U = {
  home: "/",
  rentals: "/vehicle-rental-services/",
  rates: "/rental-rates/",
  tours: "/tour-packages/",
  about: "/about-us/",
  contact: "/contact-us/",
  faqs: "/faqs/",
  privacy: "/privacy-policy/",
  terms: "/terms-and-conditions/",
  disclaimer: "/disclaimer/",
  sitemap: "/sitemap/",
  vehicle: (v) => `/${v.slug}-on-rent/`,
  vc: (v, c) => `/${v.slug}-on-rent-in-${c.slug}/`,
  city: (c) => `/vehicle-rental-in-${c.slug}/`,
  cat: (t) => `/tour-packages/${t.slug}/`,
  pkg: (p) => `/tour-packages/${p.category}/${p.slug}/`,
  occ: (o) => `/occasions/${o.slug}/`,
};

const registry = [];
function write(rel, content) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}
function copyDir(src, dst) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

/* --------------------------- schema ------------------------------ */
const orgSchema = () => {
  const o = {
    "@context": "https://schema.org", "@type": "TravelAgency", "@id": abs("/#org"),
    name: CO.name, legalName: CO.legalName, url: CO.domain,
    logo: abs(CO.logoImage || "/assets/logo.svg"), image: abs(CO.ogImage || CO.logoImage || "/assets/logo.svg"),
    telephone: CO.phoneRaw, email: CO.email, description: CO.tagline, priceRange: "$$",
    address: { "@type": "PostalAddress", streetAddress: CO.address.street, addressLocality: CO.address.city, addressRegion: CO.address.region, postalCode: CO.address.postalCode, addressCountry: CO.address.country },
    areaServed: C.cities.map((c) => ({ "@type": "City", name: c.name })),
    sameAs: Object.values(CO.social).filter(Boolean),
  };
  if (CO.googleRating) o.aggregateRating = { "@type": "AggregateRating", ratingValue: CO.googleRating.value, reviewCount: CO.googleRating.count };
  return o;
};
const crumbSchema = (crumbs) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: abs(c[1]) })),
});
const faqSchema = (list) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: list.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

/* --------------------------- components -------------------------- */
function logoHtml() {
  const img = CO.logoImage || "/assets/logo.svg";
  return `<a class="logo" href="/" aria-label="${esc(CO.name)} home"><img src="${img}" alt="${esc(CO.name)} logo" width="40" height="40"><span>${esc(CO.name)}</span></a>`;
}
function navHtml() {
  const dd = (label, href, items) =>
    `<li class="has-dd"><a href="${href}">${label}</a><ul class="dd">${items.map((i) => `<li><a href="${i[1]}">${i[0]}</a></li>`).join("")}</ul></li>`;
  return `<nav class="nav" id="nav" aria-label="Main"><ul>
    <li><a href="/">Home</a></li>
    ${dd("Vehicle Rental", U.rentals, [...C.rental.vehicles.map((v) => [`${v.icon} ${esc(v.name)} on Rent`, U.vehicle(v)]), ["💰 Rental Rates", U.rates]])}
    ${dd("Tour Packages", U.tours, C.tourCategories.map((t) => [`${t.icon} ${esc(t.name)}`, U.cat(t)]))}
    ${dd("Cities", U.rentals, C.cities.map((c) => [esc(c.name), U.city(c)]))}
    <li><a href="${U.about}">About</a></li>
    <li><a href="${U.contact}">Contact</a></li>
  </ul></nav>`;
}
function headerHtml() {
  return `<header class="header"><div class="wrap hrow">
    ${logoHtml()}
    ${navHtml()}
    <div class="hact">
      <a class="btn btn-call" href="tel:${CO.phoneRaw}" aria-label="Call ${esc(CO.phone)}"><span aria-hidden="true">📞</span><b>${esc(CO.phone)}</b></a>
      <a class="btn btn-wa" href="${wa()}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp"><span aria-hidden="true">💬</span><b>WhatsApp</b></a>
      <button class="menu-btn" aria-label="Open menu" aria-controls="nav" aria-expanded="false">☰</button>
    </div></div></header>`;
}
function footerBar() {
  return `<div class="fbar"><div class="wrap frow">
    <div class="fcopy">© ${year} ${esc(CO.name)} · <a href="${U.privacy}">Privacy</a> · <a href="${U.terms}">Terms</a> · <a href="${U.disclaimer}">Disclaimer</a> · <a href="${U.sitemap}">Sitemap</a></div>
    <div class="fact">
      <a class="btn btn-call" href="tel:${CO.phoneRaw}"><span aria-hidden="true">📞</span><b>Call Now</b></a>
      <a class="btn btn-wa" href="${wa()}" target="_blank" rel="noopener"><span aria-hidden="true">💬</span><b>WhatsApp</b></a>
      <a class="btn btn-enq" href="${U.contact}#enquiry"><span aria-hidden="true">✉️</span><b>Enquire</b></a>
    </div></div></div>`;
}
function footerHtml() {
  const col = (t, items) => `<div><h3>${t}</h3><ul>${items.map((i) => `<li><a href="${i[1]}">${i[0]}</a></li>`).join("")}</ul></div>`;
  return `<footer class="footer"><div class="wrap fgrid">
    <div><h3>${esc(CO.name)}</h3><p>${esc(CO.tagline)}. Book tour packages and vehicle rentals with transparent pricing and 24x7 support.</p>
      <address>${esc(full(CO.address))}<br><a href="tel:${CO.phoneRaw}">${esc(CO.phone)}</a><br><a href="mailto:${CO.email}">${esc(CO.email)}</a><br>${esc(CO.hours)}</address></div>
    ${col("Vehicle Rental", [...C.rental.vehicles.map((v) => [`${esc(v.name)} on Rent`, U.vehicle(v)]), ["Rental Rates", U.rates]])}
    ${col("Rent Across Cities", C.cities.map((c) => [`Vehicle Rental in ${esc(c.name)}`, U.city(c)]))}
    ${col("Tour Packages", C.tourCategories.map((t) => [esc(t.name), U.cat(t)]))}
    ${col("Occasions", C.occasions.map((o) => [esc(o.name), U.occ(o)]))}
    ${col("Company", [["About Us", U.about], ["Contact Us", U.contact], ["FAQs", U.faqs], ["Privacy Policy", U.privacy], ["Terms & Conditions", U.terms], ["Disclaimer", U.disclaimer], ["Sitemap", U.sitemap]])}
  </div><div class="wrap copy">© ${year} ${esc(CO.legalName)}. All rights reserved.</div></footer>`;
}
function thumb(item, icon, alt, cls = "") {
  return item.image
    ? `<img class="thumb ${cls}" src="${item.image}" alt="${esc(alt)}" loading="lazy" width="600" height="400">`
    : `<div class="thumb ph ${cls}" role="img" aria-label="${esc(alt)}"><span>${icon}</span></div>`;
}
function card(href, tmb, title, text, meta) {
  return `<a class="card" href="${href}">${tmb}<div class="cbody"><h3>${title}</h3><p>${text}</p>${meta ? `<div class="meta">${meta}</div>` : ""}</div></a>`;
}
const vehicleCard = (v) => card(U.vehicle(v), thumb(v, v.icon, `${v.name} on rent`), `${esc(v.name)} on Rent`, esc(v.short), `${seatRange(v)} · from ${money(minRate(v))}/km`);
const cityCard = (c) => card(U.city(c), thumb(c, "📍", `Vehicle rental in ${c.name}`), `Vehicle Rental in ${esc(c.name)}`, `Tempo traveller, bus, Urbania and car on rent in ${esc(c.name)} and nearby areas.`, "View all services →");
const catCard = (t) => card(U.cat(t), thumb(t, t.icon, t.name), esc(t.name), esc(cut(t.intro, 110)), `${C.tourPackages.filter((p) => p.category === t.slug).length} packages`);
const pkgCard = (p) => {
  const t = C.tourCategories.find((x) => x.slug === p.category);
  return card(U.pkg(p), thumb(p, t.icon, p.title), esc(p.title), esc(p.destination), `${p.days}D/${p.nights}N · from ${money(p.price)} per person`);
};
const occCard = (o) => card(U.occ(o), `<div class="thumb ph sm"><span>${o.icon}</span></div>`, esc(o.name), esc(cut(o.text, 95)));

function faqBlock(list, heading = "Frequently Asked Questions") {
  return `<section class="sec"><h2>${heading}</h2><div class="faq">${list.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div></section>`;
}
function rateTable(v) {
  return `<div class="tbl-wrap"><table class="tbl"><caption class="sr">${esc(v.name)} rental rates</caption><thead><tr><th>Vehicle</th><th>Seats</th><th>Rate per km</th><th>Min km / day</th><th>Driver allowance / day</th><th>Night halt</th><th>Local 8 hr / 80 km</th><th>Local 12 hr / 120 km</th></tr></thead><tbody>${v.models
    .map((m) => `<tr><th scope="row">${esc(m.name)}</th><td>${m.seats}</td><td>${money(m.perKm)}</td><td>${m.minKm} km</td><td>${money(m.driverAllowance)}</td><td>${money(m.nightHalt)}</td><td>${money(m.local8h)}</td><td>${money(m.local12h)}</td></tr>`)
    .join("")}</tbody></table></div><ul class="notes">${R.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`;
}
function estimator(v) {
  return `<div class="est" data-est><h3>Instant Fare Estimator</h3>
    <div class="est-grid">
      <label>Vehicle<select data-m>${v.models.map((m, i) => `<option value="${v.slug}|${i}">${esc(m.name)}</option>`).join("")}</select></label>
      <label>Total km<input type="number" min="1" value="300" data-km></label>
      <label>Days<input type="number" min="1" value="1" data-days></label>
    </div><p class="est-out" data-out aria-live="polite"></p><small>Estimate only. Tolls, parking and taxes extra.</small></div>`;
}
function routeTable(c, v) {
  const m = v.models[0];
  const rows = c.routes.map((r) => {
    const days = Math.max(1, ceil((r.km * 2) / 400));
    const kms = Math.max(r.km * 2, m.minKm * days);
    const cost = kms * m.perKm + m.driverAllowance * days;
    return `<tr><th scope="row">${esc(c.name)} to ${esc(r.to)}</th><td>${r.km} km</td><td>${ceil(r.km / 50)} hrs approx.</td><td>${money(cost)}</td></tr>`;
  }).join("");
  return `<div class="tbl-wrap"><table class="tbl"><caption class="sr">Popular routes from ${esc(c.name)}</caption><thead><tr><th>Route</th><th>Distance</th><th>Drive time</th><th>Est. round trip (${esc(m.name)})</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
function enquiryForm(ctx = "General Enquiry", opts = {}) {
  const services = [...R.vehicles.map((v) => `${v.name} on Rent`), "Tour Package", "Other"];
  return `<form class="enquiry" id="${opts.id || "enquiry"}" method="POST" action="https://api.web3forms.com/submit" novalidate>
    <input type="hidden" name="access_key" value="${esc(F.web3formsKey)}">
    <input type="hidden" name="subject" value="${esc(F.subjectPrefix)}: ${esc(ctx)}">
    <input type="hidden" name="from_name" value="${esc(CO.name)} Website">
    <input type="hidden" name="page" value="${esc(ctx)}">
    <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
    <h3>${opts.title || "Get a Free Quote"}</h3>
    <div class="fgrid2">
      <label>Full name<input name="name" required autocomplete="name"></label>
      <label>Phone / WhatsApp<input name="phone" type="tel" required autocomplete="tel"></label>
      <label>Email<input name="email" type="email" autocomplete="email"></label>
      <label>Service<select name="service">${services.map((s) => `<option${s === opts.service ? " selected" : ""}>${esc(s)}</option>`).join("")}</select></label>
      <label>City / pickup<input name="pickup" placeholder="e.g. ${esc(C.cities[0].name)}"></label>
      <label>Destination<input name="destination"></label>
      <label>Travel date<input name="date" type="date"></label>
      <label>Passengers<input name="passengers" type="number" min="1"></label>
    </div>
    <label>Message<textarea name="message" rows="3" placeholder="Tell us about your trip"></textarea></label>
    <button class="btn btn-primary" type="submit">Request Callback</button>
    <p class="form-msg" role="status" aria-live="polite" data-msg></p>
  </form>`;
}
function breadcrumbHtml(crumbs) {
  return `<nav class="crumbs" aria-label="Breadcrumb">${crumbs.map((c, i) => (i === crumbs.length - 1 ? `<span aria-current="page">${esc(c[0])}</span>` : `<a href="${c[1]}">${esc(c[0])}</a>`)).join(" › ")}</nav>`;
}
function pageHero(h1, sub, crumbs) {
  return `<section class="phero"><div class="wrap">${breadcrumbHtml(crumbs)}<h1>${h1}</h1><p>${sub}</p></div></section>`;
}
const ul = (arr) => `<ul class="ticks">${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

/* --------------------------- layout ------------------------------ */
function layout({ path: p, title, desc, body, schema = [], crumbs, noindex, priority = 0.7, og = "website", kw }) {
  const t = title.includes(CO.name) || title.length + CO.name.length + 3 > 62 ? title : `${title} | ${CO.name}`;
  const d = cut(desc, 158);
  const canon = abs(p);
  const ogImg = abs(CO.ogImage || CO.logoImage || "/assets/logo.svg");
  const ld = [orgSchema(), ...(crumbs ? [crumbSchema(crumbs)] : []), ...schema];
  if (!noindex) registry.push({ url: p, title, priority });
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t)}</title>
<meta name="description" content="${esc(d)}">
${kw ? `<meta name="keywords" content="${esc(kw)}">` : ""}
<meta name="robots" content="${noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large"}">
<link rel="canonical" href="${canon}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="${D.primary}">
<meta property="og:type" content="${og}"><meta property="og:site_name" content="${esc(CO.name)}">
<meta property="og:title" content="${esc(t)}"><meta property="og:description" content="${esc(d)}">
<meta property="og:url" content="${canon}"><meta property="og:image" content="${ogImg}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/assets/style.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${headerHtml()}
<main id="main">
${body}
</main>
${footerHtml()}
${footerBar()}
<script>window.__RATES=${JSON.stringify(R.vehicles.reduce((a, v) => ((a[v.slug] = v.models), a), {}))};window.__CUR=${JSON.stringify(R.currency)};window.__OK=${JSON.stringify(F.successMessage)};</script>
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}
const emit = (p, opts) => write(p.replace(/^\//, "") + (p.endsWith(".html") ? "" : "index.html"), layout({ path: p, ...opts }));

/* ------------------------------ PAGES ---------------------------- */
const wrapSec = (inner, cls = "") => `<div class="wrap ${cls}">${inner}</div>`;
const grid = (items, cls = "") => `<div class="grid ${cls}">${items.join("")}</div>`;
const cities = C.cities, vehicles = R.vehicles;
const topFaq = C.faqs;

/* ---- HOME ---- */
(function home() {
  const v0 = vehicles[0];
  const featured = C.tourPackages.slice(0, 6);
  const body = `
  <section class="hero"><div class="wrap hero-in">
    <div class="hero-txt">
      <p class="eyebrow">${esc(CO.tagline)}</p>
      <h1>Tour Packages & Tempo Traveller, Bus, Urbania and Car Rental in India</h1>
      <p class="lead">Plan holidays by category or hire a chauffeur-driven vehicle in ${cities.map((c) => esc(c.name)).join(", ")}. Rental from ${money(Math.min(...vehicles.map(minRate)))} per km. Clear prices, verified drivers, 24x7 support.</p>
      <div class="cta"><a class="btn btn-primary" href="${U.tours}">Explore Tour Packages</a><a class="btn btn-ghost" href="${U.rentals}">Rent a Vehicle</a></div>
    </div>
    <div class="hero-form">${enquiryForm("Home page quote", { title: "Get Prices in Minutes", id: "enquiry" })}</div>
  </div></section>
  <section class="stats"><div class="wrap statrow">${CO.stats.map((s) => `<div><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`).join("")}</div></section>
  <section class="sec">${wrapSec(`<h2>Vehicle Rental Categories</h2><p class="sub">Choose the right vehicle for your group size and budget.</p>${grid(vehicles.map(vehicleCard), "g4")}`)}</section>
  <section class="sec alt">${wrapSec(`<h2>Tour Package Categories</h2><p class="sub">Handpicked holidays for every kind of traveller.</p>${grid(C.tourCategories.map(catCard), "g3")}`)}</section>
  <section class="sec">${wrapSec(`<h2>Popular Tour Packages</h2>${grid(featured.map(pkgCard), "g3")}<p class="center"><a class="btn btn-primary" href="${U.tours}">View All Tour Packages</a></p>`)}</section>
  <section class="sec alt">${wrapSec(`<h2>Where We Operate</h2><p class="sub">Local, airport and outstation vehicle rental across five major cities.</p>${grid(cities.map(cityCard), "g3")}`)}</section>
  <section class="sec">${wrapSec(`<h2>Plan Your Trip by Occasion</h2>${grid(C.occasions.map(occCard), "g3")}`)}</section>
  <section class="sec alt">${wrapSec(`<h2>Why Book With ${esc(CO.name)}</h2><div class="why">
    <div><h3>Transparent pricing</h3><p>Per-km rates, driver allowance and night halt shown upfront on our <a href="${U.rates}">rental rates</a> page.</p></div>
    <div><h3>Verified drivers</h3><p>Experienced, courteous drivers who know highways, hill roads and city traffic.</p></div>
    <div><h3>Clean, well-kept vehicles</h3><p>Sanitised, air-conditioned vehicles maintained on a strict schedule.</p></div>
    <div><h3>Packages plus rentals</h3><p>One company for your holiday package and your private vehicle, with a single point of contact.</p></div></div>`)}</section>
  ${wrapSec(faqBlock(topFaq.slice(0, 6)))}`;
  emit("/", {
    title: `Tour Packages & Vehicle Rental in India`,
    desc: `Book tour packages and rent tempo traveller, bus, Urbania or car with driver in ${cities.map((c) => c.name).join(", ")}. Rates from ${money(Math.min(...vehicles.map(minRate)))}/km.`,
    body, priority: 1.0,
    kw: "tour packages, tempo traveller on rent, bus on rent, urbania on rent, car rental with driver, India holiday packages",
    schema: [faqSchema(topFaq.slice(0, 6)), { "@context": "https://schema.org", "@type": "WebSite", name: CO.name, url: CO.domain }],
  });
})();

/* ---- VEHICLE HUB + RATES + RENTALS OVERVIEW ---- */
(function rentals() {
  emit(U.rentals, {
    title: "Vehicle Rental Services in India: Tempo Traveller, Bus, Urbania, Car",
    desc: `Rent tempo traveller, bus, Urbania and car with driver in ${cities.map((c) => c.name).join(", ")}. Compare vehicles, rates and book online.`,
    priority: 0.9, crumbs: [["Home", "/"], ["Vehicle Rental", U.rentals]],
    body: pageHero("Vehicle Rental Services", "Chauffeur-driven vehicles for local, airport and outstation travel.", [["Home", "/"], ["Vehicle Rental", U.rentals]]) +
      `<section class="sec">${wrapSec(`<h2>Rental Categories</h2>${grid(vehicles.map(vehicleCard), "g4")}
      <h2>Rent by City</h2>${grid(cities.map(cityCard), "g3")}
      <h2>Vehicle and City Directory</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>City</th>${vehicles.map((v) => `<th>${esc(v.name)}</th>`).join("")}</tr></thead><tbody>${cities.map((c) => `<tr><th scope="row"><a href="${U.city(c)}">${esc(c.name)}</a></th>${vehicles.map((v) => `<td><a href="${U.vc(v, c)}">${esc(v.name)} in ${esc(c.name)}</a></td>`).join("")}</tr>`).join("")}</tbody></table></div>`)}</section>
      <section class="sec alt">${wrapSec(enquiryForm("Vehicle Rental Services"))}</section>`,
  });

  emit(U.rates, {
    title: "Vehicle Rental Rates: Per KM, Local and Outstation",
    desc: `Latest ${CO.name} rental rates for tempo traveller, bus, Urbania and car: per km rate, minimum km, driver allowance and local packages.`,
    priority: 0.9, crumbs: [["Home", "/"], ["Rental Rates", U.rates]],
    body: pageHero("Vehicle Rental Rates", "Transparent per-km pricing for every vehicle category.", [["Home", "/"], ["Rental Rates", U.rates]]) +
      `<section class="sec">${wrapSec(vehicles.map((v) => `<h2 id="${v.slug}"><a href="${U.vehicle(v)}">${esc(v.name)} on Rent Rates</a></h2>${rateTable(v)}`).join("") + `<h2>Book Now</h2>${enquiryForm("Rental rates")}`)}</section>`,
  });

  for (const v of vehicles) {
    const faqs = [
      { q: `What is the rate of ${v.name} on rent?`, a: `${v.name} rental starts from ${money(minRate(v))} per km and goes up to ${money(maxRate(v))} per km depending on the seating capacity. Minimum daily kilometres and driver allowance apply.` },
      { q: `How many people can sit in a ${v.name}?`, a: `Our ${v.name} fleet ranges from ${seatRange(v)}. Tell us your group size and we will suggest the best model.` },
      { q: `Is ${v.name} available for one-way trips?`, a: `Yes, one-way and round-trip outstation bookings are available. One-way drop charges depend on the route.` },
      ...topFaq.slice(0, 3),
    ];
    const body = pageHero(`${esc(v.name)} on Rent in India`, esc(v.short), [["Home", "/"], ["Vehicle Rental", U.rentals], [`${v.name} on Rent`, U.vehicle(v)]]) +
      `<section class="sec">${wrapSec(`
      <p>${esc(v.about)} ${esc(CO.name)} offers ${esc(v.name.toLowerCase())} hire for local sightseeing, airport transfers and outstation journeys with ${seatRange(v)} options. Rates start from ${money(minRate(v))} per km.</p>
      <h2>${esc(v.name)} Rental Rates</h2>${rateTable(v)}${estimator(v)}
      <div class="two"><div><h2>Features</h2>${ul(v.features)}</div><div><h2>Best For</h2>${ul(v.bestFor)}</div></div>
      <h2>${esc(v.name)} on Rent by City</h2>${grid(cities.map((c) => card(U.vc(v, c), thumb(c, "📍", `${v.name} on rent in ${c.name}`), `${esc(v.name)} on Rent in ${esc(c.name)}`, `Book ${esc(v.name.toLowerCase())} in ${esc(c.name)} for local and outstation trips.`)), "g3")}
      <h2>Other Rental Vehicles</h2>${grid(vehicles.filter((x) => x !== v).map(vehicleCard), "g3")}`)}</section>
      <section class="sec alt">${wrapSec(enquiryForm(`${v.name} on Rent`, { service: `${v.name} on Rent` }))}</section>
      ${wrapSec(faqBlock(faqs))}`;
    emit(U.vehicle(v), {
      title: `${v.name} on Rent: ${seatRange(v)}, From ${money(minRate(v))}/km`,
      desc: `${v.name} on rent with driver for local and outstation trips. ${seatRange(v)} options from ${money(minRate(v))} per km. Get a quote now.`,
      priority: 0.9, crumbs: [["Home", "/"], ["Vehicle Rental", U.rentals], [`${v.name} on Rent`, U.vehicle(v)]], body,
      kw: `${v.name.toLowerCase()} on rent, ${v.name.toLowerCase()} hire, ${v.name.toLowerCase()} booking, ${v.name.toLowerCase()} rental with driver`,
      schema: [faqSchema(faqs)],
    });
  }
})();

/* ---- CITY HUBS + VEHICLE x CITY ---- */
(function cityPages() {
  for (const c of cities) {
    const pk = C.tourPackages.filter((p) => p.startFrom.toLowerCase().includes(c.name.toLowerCase())).slice(0, 3);
    const related = (pk.length ? pk : C.tourPackages.slice(0, 3));
    const body = pageHero(`Vehicle Rental in ${esc(c.name)}`, `Tempo traveller, bus, Urbania and car on rent in ${esc(c.name)}, ${esc(c.state)}.`, [["Home", "/"], ["Vehicle Rental", U.rentals], [`Rental in ${c.name}`, U.city(c)]]) +
      `<section class="sec">${wrapSec(`
      <p>Looking for reliable vehicle rental in ${esc(c.name)}? ${esc(CO.name)} provides chauffeur-driven tempo traveller, bus, Urbania and car services across ${c.areas.slice(0, 5).map(esc).join(", ")} and nearby areas. Pickups are available from ${esc(c.airport)} and all major railway stations.</p>
      <h2>All Services in ${esc(c.name)}</h2>${grid(vehicles.map((v) => card(U.vc(v, c), thumb(v, v.icon, `${v.name} on rent in ${c.name}`), `${esc(v.name)} on Rent in ${esc(c.name)}`, esc(v.short), `${seatRange(v)} · from ${money(minRate(v))}/km`)), "g4")}
      <h2>Popular Trips from ${esc(c.name)}</h2>${routeTable(c, vehicles[0])}
      <h2>Areas We Serve in ${esc(c.name)}</h2><p>${c.areas.map(esc).join(" · ")}</p>
      <h2>Tour Packages Starting Near ${esc(c.name)}</h2>${grid(related.map(pkgCard), "g3")}
      <h2>Other Cities</h2><p>${cities.filter((x) => x !== c).map((x) => `<a href="${U.city(x)}">Vehicle rental in ${esc(x.name)}</a>`).join(" · ")}</p>`)}</section>
      <section class="sec alt">${wrapSec(enquiryForm(`Vehicle rental in ${c.name}`))}</section>`;
    emit(U.city(c), {
      title: `Vehicle Rental in ${c.name}: Tempo Traveller, Bus, Car on Rent`,
      desc: `Rent tempo traveller, bus, Urbania and car in ${c.name} with driver. Airport transfers, local and outstation trips from ${money(Math.min(...vehicles.map(minRate)))}/km.`,
      priority: 0.9, crumbs: [["Home", "/"], ["Vehicle Rental", U.rentals], [`Rental in ${c.name}`, U.city(c)]], body,
      kw: `vehicle rental in ${c.name.toLowerCase()}, tempo traveller on rent in ${c.name.toLowerCase()}, bus on rent in ${c.name.toLowerCase()}, car rental ${c.name.toLowerCase()}`,
    });

    for (const v of vehicles) {
      const m0 = v.models[0];
      const faqs = [
        { q: `What is the price of ${v.name.toLowerCase()} on rent in ${c.name}?`, a: `${v.name} hire in ${c.name} starts at ${money(minRate(v))} per km. A ${m0.name} local 8 hour / 80 km package costs about ${money(m0.local8h)}.` },
        { q: `Can I book a ${v.name.toLowerCase()} from ${c.name} airport?`, a: `Yes. We provide pickup and drop at ${c.airport} and all major railway stations in ${c.name}.` },
        { q: `Which outstation trips are popular from ${c.name}?`, a: `Travellers commonly book ${c.name} to ${c.routes.slice(0, 4).map((r) => r.to).join(", ")} and more.` },
        ...topFaq.slice(1, 4),
      ];
      const body2 = pageHero(`${esc(v.name)} on Rent in ${esc(c.name)}`, `${seatRange(v)} ${esc(v.name.toLowerCase())} hire in ${esc(c.name)} from ${money(minRate(v))} per km.`, [["Home", "/"], ["Vehicle Rental", U.rentals], [`${v.name} on Rent`, U.vehicle(v)], [c.name, U.vc(v, c)]]) +
        `<section class="sec">${wrapSec(`
        <p>Book ${esc(v.name.toLowerCase())} on rent in ${esc(c.name)} for family trips, corporate travel, weddings and sightseeing. ${esc(v.about)} Our ${esc(c.name)} team handles pickups across ${c.areas.slice(0, 6).map(esc).join(", ")} and transfers from ${esc(c.airport)}.</p>
        <h2>${esc(v.name)} Rental Rates in ${esc(c.name)}</h2>${rateTable(v)}${estimator(v)}
        <h2>Popular Outstation Routes from ${esc(c.name)}</h2>${routeTable(c, v)}
        <div class="two"><div><h2>Why Rent a ${esc(v.name)}</h2>${ul(v.features)}</div><div><h2>Ideal For</h2>${ul(v.bestFor)}</div></div>
        <h2>Areas Covered in ${esc(c.name)}</h2><p>${c.areas.map(esc).join(" · ")}</p>
        <h2>More Rentals in ${esc(c.name)}</h2><p>${vehicles.filter((x) => x !== v).map((x) => `<a href="${U.vc(x, c)}">${esc(x.name)} on rent in ${esc(c.name)}</a>`).join(" · ")} · <a href="${U.city(c)}">All services in ${esc(c.name)}</a></p>
        <h2>${esc(v.name)} on Rent in Other Cities</h2><p>${cities.filter((x) => x !== c).map((x) => `<a href="${U.vc(v, x)}">${esc(v.name)} in ${esc(x.name)}</a>`).join(" · ")}</p>
        <h2>Need a Holiday Package Instead?</h2><p>Browse our <a href="${U.tours}">tour packages</a> for hill stations, beaches, pilgrimages and weekend getaways.</p>`)}</section>
        <section class="sec alt">${wrapSec(enquiryForm(`${v.name} on rent in ${c.name}`, { service: `${v.name} on Rent` }))}</section>
        ${wrapSec(faqBlock(faqs))}`;
      emit(U.vc(v, c), {
        title: `${v.name} on Rent in ${c.name}: From ${money(minRate(v))}/km`,
        desc: `Hire ${v.name.toLowerCase()} in ${c.name} with driver. ${seatRange(v)}, airport transfers, local and outstation trips from ${money(minRate(v))}/km. Book now.`,
        priority: 0.8, crumbs: [["Home", "/"], ["Vehicle Rental", U.rentals], [`${v.name} on Rent`, U.vehicle(v)], [c.name, U.vc(v, c)]], body: body2,
        kw: `${v.name.toLowerCase()} on rent in ${c.name.toLowerCase()}, ${v.name.toLowerCase()} hire ${c.name.toLowerCase()}, ${v.name.toLowerCase()} booking ${c.name.toLowerCase()}, ${v.name.toLowerCase()} rental ${c.name.toLowerCase()} price`,
        schema: [faqSchema(faqs), { "@context": "https://schema.org", "@type": "Service", serviceType: `${v.name} rental`, name: `${v.name} on Rent in ${c.name}`, areaServed: { "@type": "City", name: c.name }, provider: { "@id": abs("/#org") }, offers: { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: minRate(v), highPrice: maxRate(v), offerCount: v.models.length } }],
      });
    }
  }
})();

/* ---- TOURS ---- */
(function tours() {
  emit(U.tours, {
    title: "Tour Packages in India by Category",
    desc: `Explore hill station, beach, pilgrimage, heritage, wildlife and weekend tour packages from ${money(Math.min(...C.tourPackages.map((p) => p.price)))} per person.`,
    priority: 0.9, crumbs: [["Home", "/"], ["Tour Packages", U.tours]],
    kw: "tour packages India, holiday packages, domestic tour packages, group tour packages",
    body: pageHero("Tour Packages in India", "Choose a category and book a hassle-free holiday.", [["Home", "/"], ["Tour Packages", U.tours]]) +
      `<section class="sec">${wrapSec(`<h2>Tour Categories</h2>${grid(C.tourCategories.map(catCard), "g3")}` +
        C.tourCategories.map((t) => `<h2 id="${t.slug}"><a href="${U.cat(t)}">${esc(t.name)}</a></h2>${grid(C.tourPackages.filter((p) => p.category === t.slug).map(pkgCard), "g3")}`).join(""))}</section>
      <section class="sec alt">${wrapSec(enquiryForm("Tour packages"))}</section>`,
  });

  for (const t of C.tourCategories) {
    const list = C.tourPackages.filter((p) => p.category === t.slug);
    const faqs = [
      { q: `What is included in ${t.name.toLowerCase()} packages?`, a: "Packages typically include accommodation, daily breakfast, private vehicle for transfers and sightseeing, and applicable taxes. Entry tickets and activities may be extra unless mentioned." },
      { q: `What is the starting price of ${t.name.toLowerCase()}?`, a: `${t.name} start from ${money(Math.min(...list.map((p) => p.price)))} per person based on group size and season.` },
      ...topFaq.slice(3, 6),
    ];
    emit(U.cat(t), {
      title: `${t.name}: Packages From ${money(Math.min(...list.map((p) => p.price)))}`,
      desc: `${t.intro} Compare ${list.length} ${t.name.toLowerCase()} packages with itinerary and price.`,
      priority: 0.85, crumbs: [["Home", "/"], ["Tour Packages", U.tours], [t.name, U.cat(t)]], kw: t.keywords,
      schema: [faqSchema(faqs)],
      body: pageHero(`${esc(t.name)}`, esc(t.intro), [["Home", "/"], ["Tour Packages", U.tours], [t.name, U.cat(t)]]) +
        `<section class="sec">${wrapSec(`<h2>${esc(t.name)} Packages</h2>${grid(list.map(pkgCard), "g3")}
        <h2>Why Book ${esc(t.name)} With Us</h2><p>${esc(CO.name)} designs ${esc(t.name.toLowerCase())} with comfortable stays, private vehicles and flexible plans. Popular searches: ${esc(t.keywords)}. Add a private <a href="${U.vehicle(vehicles[0])}">tempo traveller</a> or <a href="${U.vehicle(vehicles[3])}">car</a> for your group.</p>
        <h2>Other Tour Categories</h2><p>${C.tourCategories.filter((x) => x !== t).map((x) => `<a href="${U.cat(x)}">${esc(x.name)}</a>`).join(" · ")}</p>`)}</section>
        <section class="sec alt">${wrapSec(enquiryForm(t.name, { service: "Tour Package" }))}</section>${wrapSec(faqBlock(faqs))}`,
    });
  }

  for (const p of C.tourPackages) {
    const t = C.tourCategories.find((x) => x.slug === p.category);
    const sibs = C.tourPackages.filter((x) => x.category === p.category && x !== p);
    const faqs = [
      { q: `What is the price of ${p.title}?`, a: `${p.title} starts from ${money(p.price)} per person for ${p.days} days and ${p.nights} nights. Final price depends on group size, hotel category and travel dates.` },
      { q: `What is the best time for ${p.destination}?`, a: `The best time to visit is ${p.season}.` },
      { q: "Can this package be customised?", a: "Yes. Hotels, duration, vehicle type and sightseeing can be customised on request." },
    ];
    emit(U.pkg(p), {
      title: `${p.title}: ${p.days}D/${p.nights}N From ${money(p.price)}`,
      desc: `${p.title} for ${p.days} days / ${p.nights} nights covering ${p.destination}. Itinerary, inclusions and price from ${money(p.price)} per person.`,
      priority: 0.8, crumbs: [["Home", "/"], ["Tour Packages", U.tours], [t.name, U.cat(t)], [p.title, U.pkg(p)]],
      kw: `${p.title.toLowerCase()}, ${p.destination.toLowerCase()} tour, ${p.destination.toLowerCase()} package price, ${p.days} days ${p.destination.toLowerCase()} trip`,
      og: "article",
      schema: [faqSchema(faqs), { "@context": "https://schema.org", "@type": "TouristTrip", name: p.title, description: `${p.days} days ${p.nights} nights ${p.title} covering ${p.destination}.`, touristType: t.name, provider: { "@id": abs("/#org") }, itinerary: { "@type": "ItemList", itemListElement: p.itinerary.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: `${d[0]}: ${d[1]}`, description: d[2] })) }, offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: "https://schema.org/InStock", url: abs(U.pkg(p)) } }],
      body: pageHero(esc(p.title), `${p.days} Days / ${p.nights} Nights · ${esc(p.destination)} · From ${money(p.price)} per person`, [["Home", "/"], ["Tour Packages", U.tours], [t.name, U.cat(t)], [p.title, U.pkg(p)]]) +
        `<section class="sec">${wrapSec(`<div class="pk-layout"><div>
        <div class="facts"><div><b>Duration</b>${p.days}D / ${p.nights}N</div><div><b>Destinations</b>${esc(p.destination)}</div><div><b>Starts from</b>${esc(p.startFrom)}</div><div><b>Best season</b>${esc(p.season)}</div><div><b>Price</b>${money(p.price)} pp</div></div>
        <h2>${esc(p.title)} Highlights</h2>${ul(p.highlights)}
        <h2>Day-wise Itinerary</h2><ol class="itin">${p.itinerary.map((d) => `<li><b>${esc(d[0])}: ${esc(d[1])}</b><p>${esc(d[2])}</p></li>`).join("")}</ol>
        <div class="two"><div><h2>Inclusions</h2>${ul(["Accommodation as per plan", "Daily breakfast", "Private AC vehicle for transfers and sightseeing", "Driver allowance, fuel and parking", "All applicable taxes"])}</div>
        <div><h2>Exclusions</h2>${ul(["Airfare or train fare", "Entry tickets and activities", "Lunch and dinner unless mentioned", "Personal expenses", "Anything not listed in inclusions"])}</div></div>
        <p>Want a private vehicle for this trip? See <a href="${U.vehicle(vehicles[0])}">tempo traveller on rent</a>, <a href="${U.vehicle(vehicles[3])}">car on rent</a> or the full <a href="${U.rates}">rental rates</a>.</p>
        </div><aside class="pk-side">${enquiryForm(p.title, { service: "Tour Package", title: `Book ${esc(p.title)}` })}<a class="btn btn-wa wide" href="${wa(`Hi, I am interested in the ${p.title}.`)}" target="_blank" rel="noopener">💬 Ask on WhatsApp</a></aside></div>
        ${sibs.length ? `<h2>More ${esc(t.name)}</h2>${grid(sibs.map(pkgCard), "g3")}` : ""}`)}</section>${wrapSec(faqBlock(faqs))}`,
    });
  }
})();

/* ---- OCCASIONS ---- */
for (const o of C.occasions) {
  emit(U.occ(o), {
    title: `${o.name}: Vehicle Rental With Driver`,
    desc: cut(`${o.text} Book tempo traveller, bus, Urbania or car for ${o.name.toLowerCase()}.`, 155),
    priority: 0.6, crumbs: [["Home", "/"], [o.name, U.occ(o)]],
    kw: `${o.name.toLowerCase()}, ${o.name.toLowerCase()} vehicle rental, bus on rent for ${o.name.toLowerCase()}`,
    body: pageHero(esc(o.name), esc(o.text), [["Home", "/"], [o.name, U.occ(o)]]) +
      `<section class="sec">${wrapSec(`<h2>Recommended Vehicles</h2>${grid(vehicles.map(vehicleCard), "g4")}<h2>Available In</h2><p>${cities.map((c) => `<a href="${U.city(c)}">${esc(c.name)}</a>`).join(" · ")}</p><p>Looking for holidays? See our <a href="${U.tours}">tour packages</a>.</p>`)}</section>
      <section class="sec alt">${wrapSec(enquiryForm(o.name))}</section>`,
  });
}

/* ---- COMPANY PAGES ---- */
(function company() {
  const addr = `<address class="cbox"><h3>${esc(CO.legalName)}</h3>${esc(full(CO.address))}<br>Phone: <a href="tel:${CO.phoneRaw}">${esc(CO.phone)}</a><br>WhatsApp: <a href="${wa()}" target="_blank" rel="noopener">Chat now</a><br>Email: <a href="mailto:${CO.email}">${esc(CO.email)}</a><br>Hours: ${esc(CO.hours)}<br><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(full(CO.address))}" target="_blank" rel="noopener">View on Google Maps</a></address>`;
  emit(U.about, {
    title: "About Us", desc: `${CO.name} is a travel company offering tour packages and vehicle rental across ${cities.map((c) => c.name).join(", ")}. Learn about our story and values.`,
    priority: 0.5, crumbs: [["Home", "/"], ["About Us", U.about]],
    body: pageHero("About Us", esc(CO.tagline), [["Home", "/"], ["About Us", U.about]]) +
      `<section class="sec">${wrapSec(`<p>${esc(CO.name)} (${esc(CO.legalName)}) started in ${CO.foundedYear} with one goal: make group travel and holidays simple, safe and fairly priced. Today we serve travellers in ${cities.map((c) => esc(c.name)).join(", ")} with chauffeur-driven <a href="${U.rentals}">vehicle rentals</a> and curated <a href="${U.tours}">tour packages</a>.</p>
      <h2>What We Offer</h2>${ul(["Tempo traveller, bus, Urbania and car rental with driver", "Tour packages by category: hills, beaches, pilgrimage, heritage, wildlife and weekends", "Transparent per-km rates and no hidden charges", "24x7 customer support on call and WhatsApp"])}
      <h2>Our Numbers</h2><div class="statrow light">${CO.stats.map((s) => `<div><b>${esc(s.n)}</b><span>${esc(s.l)}</span></div>`).join("")}</div>
      <h2>Contact</h2>${addr}`)}</section>`,
  });
  emit(U.contact, {
    title: "Contact Us", desc: `Contact ${CO.name} for tour packages and vehicle rental quotes. Call ${CO.phone}, WhatsApp or send an enquiry.`,
    priority: 0.6, crumbs: [["Home", "/"], ["Contact Us", U.contact]],
    body: pageHero("Contact Us", "Call, WhatsApp or send an enquiry. We reply fast.", [["Home", "/"], ["Contact Us", U.contact]]) +
      `<section class="sec">${wrapSec(`<div class="two">${addr}<div>${enquiryForm("Contact page")}</div></div>`)}</section>`,
  });
  emit(U.faqs, {
    title: "FAQs", desc: `Answers to common questions about booking tour packages and renting vehicles with ${CO.name}.`,
    priority: 0.5, crumbs: [["Home", "/"], ["FAQs", U.faqs]], schema: [faqSchema(topFaq)],
    body: pageHero("Frequently Asked Questions", "Everything you need to know before you book.", [["Home", "/"], ["FAQs", U.faqs]]) + `<section class="sec">${wrapSec(faqBlock(topFaq, "General Questions") + `<p>Still have questions? <a href="${U.contact}">Contact us</a>.</p>`)}</section>`,
  });

  const legal = (p, title, desc, sections) => emit(p, {
    title, desc, priority: 0.3, crumbs: [["Home", "/"], [title, p]],
    body: pageHero(title, `Last updated: ${today}`, [["Home", "/"], [title, p]]) + `<section class="sec">${wrapSec(`<div class="legal">${sections.map((s) => `<h2>${s[0]}</h2><p>${s[1]}</p>`).join("")}</div>`)}</section>`,
  });
  legal(U.privacy, "Privacy Policy", `How ${CO.name} collects, uses and protects your personal information.`, [
    ["Information we collect", `When you submit an enquiry we collect your name, phone number, email address, travel details and any message you provide. Our website may also collect basic technical data such as browser type and pages visited.`],
    ["How we use it", `We use your information to respond to enquiries, prepare quotes, confirm bookings, provide support and improve our services. We do not sell your personal information.`],
    ["Form processing", `Enquiry forms are processed by a third-party form service (Web3Forms), which delivers submissions to us. Their privacy practices apply to the transmission of that data.`],
    ["Sharing", `We share details only with drivers, hotels and partners needed to fulfil your booking, or where the law requires it.`],
    ["Cookies", `This website uses minimal or no cookies. If analytics or advertising tools are added later, this policy will be updated.`],
    ["Your rights", `You may request access, correction or deletion of your data by emailing <a href="mailto:${CO.email}">${esc(CO.email)}</a>.`],
    ["Contact", `${esc(CO.legalName)}, ${esc(full(CO.address))}. Email: ${esc(CO.email)}. Phone: ${esc(CO.phone)}. See also our <a href="${U.terms}">Terms</a> and <a href="${U.disclaimer}">Disclaimer</a>.`],
  ]);
  legal(U.terms, "Terms & Conditions", `Terms and conditions for tour packages and vehicle rental bookings with ${CO.name}.`, [
    ["Bookings", `A booking is confirmed only after we acknowledge it in writing and receive the advance payment. Prices may change until a booking is confirmed.`],
    ["Rates and charges", `Vehicle rates are per kilometre with minimum daily kilometres, driver allowance and night halt as listed on the <a href="${U.rates}">rental rates</a> page. Tolls, parking, state taxes and GST are extra unless stated.`],
    ["Cancellation and refund", `Cancellation charges depend on how close to the travel date you cancel and the service booked. The applicable charges are shared at the time of booking.`],
    ["Customer responsibilities", `Customers must carry valid identification, behave respectfully with the driver and staff, and pay for any damage caused to the vehicle by the passengers.`],
    ["Delays and force majeure", `We are not liable for delays or changes caused by weather, road closures, strikes, government orders or other events beyond our control.`],
    ["Governing law", `These terms are governed by the laws of India. Disputes fall under the jurisdiction of the courts in ${esc(CO.address.city)}.`],
  ]);
  legal(U.disclaimer, "Disclaimer", `Website disclaimer for ${CO.name}: information accuracy, pricing and third-party links.`, [
    ["General information", `The information on this website is provided in good faith for general guidance. Despite our care, we do not guarantee that it is complete, current or error-free.`],
    ["Prices and availability", `All prices, rates and itineraries are indicative and may change with season, fuel costs, taxes and availability. The final quote shared at booking applies.`],
    ["Images and trademarks", `Third-party names, logos and trademarks mentioned on this website belong to their respective owners. ${esc(CO.name)} is an independent business and is not affiliated with or endorsed by any other travel or rental brand.`],
    ["Third-party links", `We are not responsible for the content or privacy practices of external websites linked from this site.`],
    ["Travel risks", `Travel involves inherent risks such as weather, traffic and health conditions. Travellers are responsible for suitable insurance and for following local rules.`],
    ["Contact", `For questions, <a href="${U.contact}">contact us</a>.`],
  ]);

  const sections = [
    ["Main Pages", [["Home", "/"], ["About Us", U.about], ["Contact Us", U.contact], ["FAQs", U.faqs], ["Rental Rates", U.rates]]],
    ["Vehicle Rental", [["Vehicle Rental Services", U.rentals], ...vehicles.map((v) => [`${v.name} on Rent`, U.vehicle(v)])]],
    ...cities.map((c) => [`Rental in ${c.name}`, [[`Vehicle Rental in ${c.name}`, U.city(c)], ...vehicles.map((v) => [`${v.name} on Rent in ${c.name}`, U.vc(v, c)])]]),
    ["Tour Packages", [["All Tour Packages", U.tours], ...C.tourCategories.map((t) => [t.name, U.cat(t)])]],
    ...C.tourCategories.map((t) => [t.name, C.tourPackages.filter((p) => p.category === t.slug).map((p) => [p.title, U.pkg(p)])]),
    ["Occasions", C.occasions.map((o) => [o.name, U.occ(o)])],
    ["Legal", [["Privacy Policy", U.privacy], ["Terms & Conditions", U.terms], ["Disclaimer", U.disclaimer]]],
  ];
  emit(U.sitemap, {
    title: "HTML Sitemap", desc: `Browse every page on ${CO.name}: tour packages, vehicle rentals, cities and company pages.`, priority: 0.3,
    crumbs: [["Home", "/"], ["Sitemap", U.sitemap]],
    body: pageHero("Sitemap", "Every page on our website in one place.", [["Home", "/"], ["Sitemap", U.sitemap]]) +
      `<section class="sec">${wrapSec(`<div class="smap">${sections.map((s) => `<div><h2>${esc(s[0])}</h2><ul>${s[1].map((i) => `<li><a href="${i[1]}">${esc(i[0])}</a></li>`).join("")}</ul></div>`).join("")}</div>`)}</section>`,
  });

  write("404.html", layout({
    path: "/404.html", title: "Page Not Found", desc: "The page you are looking for does not exist.", noindex: true,
    body: pageHero("Page Not Found", "Sorry, we could not find that page.", [["Home", "/"], ["404", "/404.html"]]) +
      `<section class="sec">${wrapSec(`<p>Try one of these: <a href="/">Home</a> · <a href="${U.tours}">Tour Packages</a> · <a href="${U.rentals}">Vehicle Rental</a> · <a href="${U.sitemap}">Sitemap</a></p>`)}</section>`,
  }));
})();

/* ------------------- ASSETS: css, js, logo, favicon -------------- */
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${D.primary}"/><stop offset="1" stop-color="${D.primaryDark}"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><path d="M8 48 Q32 36 56 48" stroke="${D.accent}" stroke-width="4" fill="none" stroke-linecap="round"/><text x="32" y="38" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="22" fill="#fff">${esc(CO.logoInitials)}</text></svg>`;
write("assets/logo.svg", logoSvg);
write("assets/favicon.svg", logoSvg);

write("assets/style.css", `:root{--primary:${D.primary};--primary-d:${D.primaryDark};--accent:${D.accent};--wa:${D.whatsapp};--ink:${D.ink};--muted:${D.muted};--bg:${D.bg};--card:${D.card};--r:${D.radius};--hh:${D.headerHeight}px;--fb:${D.footerBarHeight}px;--font:${D.font}}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:var(--font);color:var(--ink);background:var(--bg);line-height:1.65;padding-top:var(--hh);padding-bottom:var(--fb);font-size:16px}
[id]{scroll-margin-top:calc(var(--hh) + 14px)}
a{color:var(--primary)}img{max-width:100%;height:auto}
.wrap{max-width:1180px;margin:0 auto;padding:0 18px}
.skip{position:absolute;left:-999px;top:0;background:#fff;padding:8px;z-index:300}.skip:focus{left:8px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.hp{position:absolute;left:-9999px}
h1,h2,h3{line-height:1.25;margin:0 0 .5em}h1{font-size:clamp(1.7rem,4vw,2.7rem)}h2{font-size:clamp(1.35rem,2.6vw,1.9rem);margin-top:1.6em}h3{font-size:1.1rem}
.sub{color:var(--muted);margin-top:-.2em}.center{text-align:center}
/* fixed header */
.header{position:fixed;top:0;left:0;right:0;height:var(--hh);background:#fff;box-shadow:0 2px 14px rgba(0,0,0,.09);z-index:100}
.hrow{display:flex;align-items:center;gap:22px;height:var(--hh)}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--primary-d);font-weight:800;font-size:1.15rem;white-space:nowrap}.logo img{border-radius:10px}
.nav{flex:1;min-width:0}.nav>ul{display:flex;gap:2px;list-style:none;margin:0;padding:0;justify-content:flex-end}
.nav a{display:block;white-space:nowrap;padding:8px 10px;color:var(--ink);text-decoration:none;font-weight:600;font-size:.95rem;border-radius:8px}
.nav a:hover,.nav a:focus{background:#e8f1f3;color:var(--primary)}
.has-dd{position:relative}.dd{display:none;position:absolute;top:100%;left:0;min-width:250px;background:#fff;list-style:none;margin:0;padding:8px;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.16)}
.has-dd:hover .dd,.has-dd:focus-within .dd{display:block}.has-dd>a:after{content:" ▾";font-size:.7em}
.hact{display:flex;align-items:center;gap:8px}
.btn{display:inline-flex;align-items:center;gap:6px;padding:9px 15px;border-radius:999px;text-decoration:none;font-weight:700;font-size:.92rem;border:2px solid transparent;cursor:pointer;font-family:inherit;line-height:1.2}
.btn,.btn b{white-space:nowrap}.btn b{font-weight:700}.btn-call{background:var(--primary);color:#fff}.btn-wa{background:var(--wa);color:#fff}.btn-enq{background:var(--accent);color:#1d1400}
.btn-primary{background:var(--accent);color:#1d1400;padding:12px 22px}.btn-ghost{border-color:#fff;color:#fff}.btn:hover{filter:brightness(1.07)}.wide{display:flex;justify-content:center;margin-top:12px}
.menu-btn{display:none;background:var(--primary);color:#fff;border:0;border-radius:10px;font-size:1.3rem;padding:6px 12px;cursor:pointer}
/* fixed footer bar */
.fbar{position:fixed;bottom:0;left:0;right:0;height:var(--fb);background:var(--primary-d);color:#e6f1f3;z-index:100;box-shadow:0 -2px 14px rgba(0,0,0,.18)}
.frow{display:flex;justify-content:space-between;align-items:center;height:var(--fb);gap:10px}.fcopy{font-size:.85rem}.fcopy a{color:#fff}.fact{display:flex;gap:8px}.fact .btn{padding:8px 14px}
/* hero */
.hero{background:linear-gradient(135deg,var(--primary-d),var(--primary) 60%,#1a8da3);color:#fff;padding:46px 0}
.hero-in{display:grid;grid-template-columns:1.1fr .9fr;gap:34px;align-items:center}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:.8rem;color:var(--accent);font-weight:700;margin:0 0 8px}
.lead{font-size:1.08rem;opacity:.95}.cta{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}
.hero-form .enquiry{color:var(--ink)}
.phero{background:linear-gradient(120deg,var(--primary-d),var(--primary));color:#fff;padding:30px 0}.phero p{margin:.2em 0 0;opacity:.92}
.crumbs{font-size:.85rem;opacity:.9;margin-bottom:8px}.crumbs a{color:#fff}
.stats{background:#fff;border-bottom:1px solid #e3ecee}.statrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;padding:20px 18px;text-align:center}
.statrow b{display:block;font-size:1.6rem;color:var(--primary)}.statrow span{color:var(--muted);font-size:.9rem}.statrow.light{background:#fff;border-radius:var(--r)}
/* sections and cards */
.sec{padding:38px 0}.sec.alt{background:#eaf2f4}
.grid{display:grid;gap:18px;margin:18px 0}.g3{grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}.g4{grid-template-columns:repeat(auto-fill,minmax(235px,1fr))}
.card{display:block;background:var(--card);border-radius:var(--r);overflow:hidden;text-decoration:none;color:inherit;box-shadow:0 2px 12px rgba(10,50,60,.08);transition:transform .15s,box-shadow .15s}
.card:hover{transform:translateY(-3px);box-shadow:0 10px 26px rgba(10,50,60,.16)}
.thumb{width:100%;aspect-ratio:3/2;object-fit:cover;display:block}.thumb.ph{display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#d7ebf0,#f3e6c8);font-size:3.2rem}.thumb.sm{aspect-ratio:3/1}
.cbody{padding:14px 16px 16px}.cbody h3{margin-bottom:.3em;color:var(--primary-d)}.cbody p{margin:0 0 8px;color:var(--muted);font-size:.93rem}.meta{font-size:.85rem;font-weight:700;color:var(--primary)}
.why{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:20px}.why div{background:#fff;padding:18px;border-radius:var(--r)}
.two{display:grid;grid-template-columns:1fr 1fr;gap:26px}
.ticks{list-style:none;padding:0;margin:0 0 1em}.ticks li{padding-left:26px;position:relative;margin:.35em 0}.ticks li:before{content:"✓";position:absolute;left:0;color:var(--primary);font-weight:800}
.tbl-wrap{overflow-x:auto;margin:14px 0;border-radius:var(--r);box-shadow:0 2px 12px rgba(10,50,60,.08)}.tbl{width:100%;border-collapse:collapse;background:#fff;font-size:.92rem;min-width:620px}
.tbl th,.tbl td{padding:10px 12px;text-align:left;border-bottom:1px solid #e3ecee}.tbl thead th{background:var(--primary);color:#fff;white-space:nowrap}.tbl tbody th{font-weight:700}
.notes{font-size:.85rem;color:var(--muted)}
.est{background:#fff;padding:18px;border-radius:var(--r);border:2px dashed var(--accent);margin:18px 0}.est-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}.est-out{font-size:1.25rem;font-weight:800;color:var(--primary)}
/* forms */
.enquiry{background:#fff;padding:22px;border-radius:var(--r);box-shadow:0 6px 24px rgba(10,50,60,.12)}.enquiry h3{color:var(--primary-d);margin-top:0}
.fgrid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
label{display:block;font-size:.85rem;font-weight:600;margin-bottom:10px}input,select,textarea{width:100%;margin-top:4px;padding:10px 12px;border:1.5px solid #c8d8dc;border-radius:10px;font:inherit;background:#fff}
input:focus,select:focus,textarea:focus{outline:2px solid var(--accent);border-color:var(--accent)}.form-msg{font-weight:700;margin:10px 0 0}.form-msg.ok{color:#0a7a3d}.form-msg.err{color:#b3261e}
.pk-layout{display:grid;grid-template-columns:1fr 360px;gap:30px;align-items:start}.pk-side{position:sticky;top:calc(var(--hh) + 14px)}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:10px}.facts div{background:#fff;padding:12px;border-radius:12px;font-size:.9rem}.facts b{display:block;color:var(--muted);font-size:.75rem;text-transform:uppercase;letter-spacing:.06em}
.itin{list-style:none;padding:0;counter-reset:d}.itin li{background:#fff;border-left:4px solid var(--accent);padding:12px 16px;margin:10px 0;border-radius:0 12px 12px 0}.itin p{margin:.2em 0 0;color:var(--muted)}
.faq details{background:#fff;border-radius:12px;margin:10px 0;padding:14px 18px;box-shadow:0 1px 8px rgba(10,50,60,.07)}.faq summary{cursor:pointer;font-weight:700}.faq p{margin:.6em 0 0;color:var(--muted)}
.cbox{display:block;font-style:normal;background:#fff;padding:20px;border-radius:var(--r);box-shadow:0 2px 12px rgba(10,50,60,.08)}
.legal h2{font-size:1.2rem}.smap{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px 28px}.smap h2{font-size:1.05rem;margin-top:1em}.smap ul{padding-left:18px;margin:0}
/* footer */
.footer{background:#0c2a33;color:#c7d9de;padding:40px 0 18px;font-size:.92rem}.footer a{color:#e6f1f3;text-decoration:none}.footer a:hover{text-decoration:underline}
.fgrid{display:grid;grid-template-columns:1.5fr repeat(5,1fr);gap:24px}.footer h3{color:#fff;font-size:1rem}.footer ul{list-style:none;padding:0;margin:0}.footer li{margin:.35em 0}.footer address{font-style:normal;line-height:1.8}
.copy{border-top:1px solid #1f4650;margin-top:26px;padding-top:14px;text-align:center;font-size:.85rem}
/* responsive */
@media(max-width:1180px){.hact .btn-call b{display:none}}
@media(max-width:1000px){.fgrid{grid-template-columns:repeat(2,1fr)}.hero-in,.pk-layout,.two{grid-template-columns:1fr}.pk-side{position:static}}
@media(max-width:900px){.menu-btn{display:block}.hact .btn-call b,.hact .btn-wa b{display:none}.hact .btn{padding:9px 12px}
 .nav{position:fixed;top:var(--hh);left:0;right:0;bottom:var(--fb);background:#fff;overflow-y:auto;display:none;padding:10px 14px}.nav.open{display:block}
 .nav>ul{flex-direction:column;align-items:stretch}.dd{display:block;position:static;box-shadow:none;padding:0 0 0 14px;min-width:0}.has-dd>a:after{content:""}}
@media(max-width:640px){body{font-size:15px}.logo{min-width:0}.logo span{overflow:hidden;text-overflow:ellipsis;max-width:120px;font-size:.95rem}.logo img{flex:none}.fcopy{display:none}.frow{justify-content:center}.fact{width:100%}.fact{gap:6px}.fact .btn{flex:1;justify-content:center;padding:8px 6px;font-size:.82rem}.fgrid2{grid-template-columns:1fr}.fgrid{grid-template-columns:1fr}.logo span{font-size:1rem}}
`);

write("assets/app.js", `(function(){
var mb=document.querySelector('.menu-btn'),nav=document.getElementById('nav');
if(mb){mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'✕':'☰';});}
document.querySelectorAll('form.enquiry').forEach(function(f){
 f.addEventListener('submit',function(e){
  e.preventDefault();var msg=f.querySelector('[data-msg]'),btn=f.querySelector('button[type=submit]');
  if(!f.name.value.trim()||!f.phone.value.trim()){msg.textContent='Please enter your name and phone number.';msg.className='form-msg err';return;}
  var data={};new FormData(f).forEach(function(v,k){data[k]=v;});
  btn.disabled=true;msg.textContent='Sending...';msg.className='form-msg';
  fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)})
  .then(function(r){return r.json();}).then(function(j){
    if(j.success){msg.textContent=window.__OK;msg.className='form-msg ok';f.reset();}else{throw new Error(j.message);}
  }).catch(function(){msg.textContent='Could not send. Please call or WhatsApp us.';msg.className='form-msg err';}).then(function(){btn.disabled=false;});
 });
});
document.querySelectorAll('[data-est]').forEach(function(box){
 var m=box.querySelector('[data-m]'),km=box.querySelector('[data-km]'),d=box.querySelector('[data-days]'),out=box.querySelector('[data-out]');
 function calc(){var p=m.value.split('|'),r=window.__RATES[p[0]][+p[1]],days=Math.max(1,+d.value||1),k=Math.max(+km.value||0,r.minKm*days);
  var t=k*r.perKm+r.driverAllowance*days;out.textContent='Approx. '+window.__CUR+t.toLocaleString('en-IN')+' for '+k+' km, '+days+' day(s)';}
 [m,km,d].forEach(function(el){el.addEventListener('input',calc);});calc();
});
})();`);

/* ------------------- SEO FILES ---------------------------------- */
const urls = registry.slice().sort((a, b) => b.priority - a.priority);
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${abs(u.url)}</loc><lastmod>${today}</lastmod><changefreq>${u.priority >= 0.8 ? "weekly" : "monthly"}</changefreq><priority>${u.priority.toFixed(1)}</priority></url>`).join("\n")}\n</urlset>\n`);
write("llms.txt", `# ${CO.name}

> ${CO.tagline}. ${CO.name} offers chauffeur-driven vehicle rental (tempo traveller, bus, Urbania, car) in ${cities.map((c) => c.name).join(", ")} and tour packages across India, organised by category.

Contact: ${CO.phone} | ${CO.email} | ${full(CO.address)}

## Vehicle Rental
${vehicles.map((v) => `- [${v.name} on Rent](${abs(U.vehicle(v))}): ${v.short}. From ${money(minRate(v))} per km.`).join("\n")}
- [Rental Rates](${abs(U.rates)}): per-km rates, minimum km, driver allowance and local packages.
- [All Vehicle Rental Services](${abs(U.rentals)})

## Rental by City
${cities.map((c) => `- [Vehicle Rental in ${c.name}](${abs(U.city(c))})`).join("\n")}

## Tour Packages by Category
${C.tourCategories.map((t) => `- [${t.name}](${abs(U.cat(t))}): ${t.intro}`).join("\n")}

## Tour Packages
${C.tourPackages.map((p) => `- [${p.title}](${abs(U.pkg(p))}): ${p.days}D/${p.nights}N, from ${money(p.price)} per person`).join("\n")}

## Company
- [About Us](${abs(U.about)})
- [Contact Us](${abs(U.contact)})
- [FAQs](${abs(U.faqs)})
- [Privacy Policy](${abs(U.privacy)})
- [Terms & Conditions](${abs(U.terms)})
- [Disclaimer](${abs(U.disclaimer)})
- [HTML Sitemap](${abs(U.sitemap)})
`);
write("htaccess.txt", `# Rename this file to ".htaccess" on your Apache/LiteSpeed server.
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
RewriteEngine On
# Force HTTPS
RewriteCond %{HTTPS} off
RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
# Force www (change to non-www if you prefer; keep in sync with config.js domain)
RewriteCond %{HTTP_HOST} !^www\\. [NC]
RewriteRule ^ https://www.%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
# Strip index.html
RewriteCond %{THE_REQUEST} \\s/+(.*?/)?index\\.html[\\s?] [NC]
RewriteRule ^ /%1 [R=301,L,NE]
# Add trailing slash to folders
RewriteCond %{REQUEST_FILENAME} -d
RewriteCond %{REQUEST_URI} !/$
RewriteRule ^(.*)$ /$1/ [L,R=301]
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml text/plain application/xml
</IfModule>

<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType text/css "access plus 1 month"
ExpiresByType application/javascript "access plus 1 month"
ExpiresByType image/svg+xml "access plus 1 year"
ExpiresByType image/jpeg "access plus 1 year"
ExpiresByType image/png "access plus 1 year"
ExpiresByType image/webp "access plus 1 year"
ExpiresByType text/html "access plus 0 seconds"
</IfModule>

<IfModule mod_headers.c>
Header always set X-Content-Type-Options "nosniff"
Header always set X-Frame-Options "SAMEORIGIN"
Header always set Referrer-Policy "strict-origin-when-cross-origin"
Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
</IfModule>
`);

copyDir(path.join(__dirname, "public"), OUT);
console.log(`Built ${registry.length} indexable pages into ${OUT}`);
