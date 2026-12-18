// Writes every page except privacy.html, in English and Korean, from addons.json and the texts below.
// When an add-on is published, fill in its "url" and run: node build.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const ROOT = import.meta.dirname;
const SITE = "https://cpfmm2021.github.io";
// Web app address of contact-inbox.gs. CONTACT_URL replaces it for tests.
const INBOX = process.env.CONTACT_URL ?? "https://script.google.com/macros/s/AKfycby9nE482R9wCaUM1N_gxOsG9NbOiNHXg9wJTLmmZRcMTNzHM9uLnv71AOOM1qHIxNEa/exec";
if (!INBOX) console.warn("The contact form has no address yet: do not publish.");
const addons = JSON.parse(readFileSync(join(ROOT, "addons.json"), "utf8"));
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const TEXT = {
    en: {
        base: "/", other: "한국어", otherCode: "ko", addons: "Add-ons", contact: "Contact", privacy: "Privacy policy",
        title: "Brian Lee: add-ons for Adobe Express",
        description: "Brian Lee makes Adobe Express add-ons that draw graphs, circuit diagrams, sheet music, drum charts, character practice sheets and star maps.",
        intro: "Add-ons for Adobe Express. Each one draws something that takes a long time by hand, like a function graph, a circuit diagram or a line of music. You enter the values, and the drawing goes into your design.",
        overview: [
            ["For lessons", "{math}, {science}, {music} and {hanzi} make the figures for worksheets, tests and handouts. Many can leave out values or labels, so students fill them in."],
            ["For posters and gifts", "{stars} draws your constellation, or the sky of a wedding, a birthday or any other night, with a title and the date below it."],
            ["How they work", "Enter your values, check the preview and add the drawing to your page. It is calculated from what you enter, without AI image generation, and you can still change its colors and size in Adobe Express."]
        ],
        none: "In development. None of these is published yet.", some: "Add-ons without a link to Adobe Express are still in development.",
        soon: "In development, not published yet.", open: "Open in Adobe Express",
        gallery: "What it draws", made: "Every picture here was drawn by the add-on. Select one to see it larger.",
        data: "Privacy", dataText: "Drawings are made in your browser. The add-on does not send what you enter to me or anyone else, and there is no account to create.",
        all: "All add-ons",
        contactText: "Questions, bug reports and requests for a drawing that is missing are all welcome.",
        about: "About", general: "Something else", email: "Your email", message: "Message", send: "Send",
        sending: "Sending…", sent: "Sent. I will reply to your email address.", failed: "Not sent. Check your connection and try again.",
        use: "I use your email address only to reply."
    },
    ko: {
        base: "/ko/", other: "English", otherCode: "en", addons: "애드온", contact: "문의하기", privacy: "개인정보 처리방침 (영어)",
        title: "Brian Lee: Adobe Express 애드온",
        description: "Brian Lee가 만드는 Adobe Express 애드온. 함수 그래프, 회로도, 악보, 드럼보, 한자 쓰기 학습지, 별자리 지도를 그립니다.",
        intro: "함수 그래프, 회로도, 악보처럼 손으로 그리려면 오래 걸리는 것을 대신 그려 주는 Adobe Express 애드온입니다. 값을 입력하면 그림이 디자인에 들어갑니다.",
        overview: [
            ["수업 자료", "{math}, {science}, {music}, {hanzi}로 학습지와 시험지, 유인물에 넣을 그림을 만듭니다. 값이나 이름표를 비워 학생이 채우는 문제로 만들 수 있는 그림이 많습니다."],
            ["포스터와 선물", "{stars}으로 내 별자리나 결혼식 날, 태어난 날의 밤하늘을 그리고, 아래에 제목과 날짜를 넣습니다."],
            ["사용 방법", "값을 입력하고 미리보기를 확인한 뒤 페이지에 넣습니다. AI로 이미지를 생성하지 않고 입력한 값으로 계산해 그리며, 넣은 뒤에도 Adobe Express에서 색과 크기를 바꿀 수 있습니다."]
        ],
        none: "모두 개발 중이며 아직 출시하지 않았습니다.", some: "Adobe Express 링크가 없는 애드온은 개발 중입니다.",
        soon: "개발 중이며 아직 출시하지 않았습니다.", open: "Adobe Express에서 열기",
        gallery: "그릴 수 있는 것", made: "모두 이 애드온으로 그린 그림입니다. 누르면 크게 볼 수 있습니다.",
        data: "개인정보", dataText: "그림은 사용자의 브라우저 안에서 만들어집니다. 입력한 내용을 저에게도 다른 곳에도 보내지 않으며, 가입할 필요가 없습니다.",
        all: "애드온 전체 보기",
        contactText: "궁금한 점, 오류, 추가했으면 하는 그림이 있으면 알려 주세요.",
        about: "문의 대상", general: "기타", email: "답장받을 이메일", message: "내용", send: "보내기",
        sending: "보내는 중…", sent: "보냈습니다. 적어 주신 이메일로 답장하겠습니다.", failed: "보내지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.",
        use: "이메일 주소는 답장에만 씁니다."
    }
};

const icon = (a, size) => {
    const path = `images/icons/${a.id}.png`;
    if (!existsSync(join(ROOT, path))) throw new Error(`${path} is missing`);
    return `<img class="icon" src="/${path}" alt="" width="${size}" height="${size}">`;
};
const pathOf = (addon, name, language) => `images/${addon.id}/${name}.${addon.dark ? "en" : language}.${addon.type ?? "svg"}`;

function picture(addon, name, language, caption, attributes = "") {
    const path = pathOf(addon, name, language);
    if (!existsSync(join(ROOT, path))) throw new Error(`${path} is missing`);
    return `<img src="/${path}" alt="${esc(caption)}"${attributes}>`;
}

function page(language, path, { title, description, main }) {
    const t = TEXT[language];
    const other = TEXT[t.otherCode];
    const url = l => `${SITE}${TEXT[l].base}${path}`;
    const html = `<!DOCTYPE html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url(language)}">
<link rel="alternate" hreflang="en" href="${url("en")}">
<link rel="alternate" hreflang="ko" href="${url("ko")}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url(language)}">
<meta property="og:image" content="${SITE}/images/share.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/style.css">
<script src="/contact.js" defer></script>
</head>
<body>
<header>
  <a class="home" href="${t.base}"><img src="/images/icons/brian-lee.png" alt="" width="28" height="28">Brian Lee</a>
  <nav>
    <a href="${t.base}#addons">${t.addons}</a>
    <a href="#contact">${t.contact}</a>
    <a href="${other.base}${path}" lang="${t.otherCode}" hreflang="${t.otherCode}">${t.other}</a>
  </nav>
</header>
<main>
${main}
</main>
<footer>
  <span>© 2026 Brian Lee</span>
  <a href="/privacy.html">${t.privacy}</a>
</footer>
</body>
</html>
`;
    const file = join(ROOT, t.base, path, "index.html");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, html);
}

function contact(t, chosen) {
    const options = [...addons.map(a => a.name), t.general].map(name => `<option${name === chosen ? " selected" : ""}>${esc(name)}</option>`);
    return `<section class="contact" id="contact">
  <div>
    <h2>${t.contact}</h2>
    <p>${t.contactText}</p>
  </div>
  <form id="contact-form" action="${esc(INBOX)}" method="post" data-sending="${t.sending}" data-sent="${t.sent}" data-failed="${t.failed}">
    <label for="about">${t.about}</label>
    <select id="about" name="about">${options.join("")}</select>
    <label for="email">${t.email}</label>
    <input id="email" name="email" type="email" autocomplete="email" maxlength="200" aria-describedby="use" required>
    <p id="use">${t.use}</p>
    <label for="message">${t.message}</label>
    <textarea id="message" name="message" rows="6" maxlength="5000" required></textarea>
    <input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button type="submit">${t.send}</button>
    <p id="form-status" role="status"></p>
  </form>
</section>`;
}

const published = addons.filter(a => a.url).length;
for (const language of ["en", "ko"]) {
    const t = TEXT[language];
    const captionOf = ([, en, ko]) => (language === "ko" ? ko : en);
    const note = published === 0 ? t.none : published < addons.length ? t.some : "";

    page(language, "", {
        title: t.title,
        description: t.description,
        main: `<section class="intro about">
  <div>
    <h1>Brian Lee</h1>
    <p>${t.intro}</p>
  </div>
  <dl>
${t.overview.map(([term, text]) => `    <dt>${term}</dt>\n    <dd>${text.replace(/\{(\w+)\}/g, (_, id) => `<a href="${t.base}${id}/">${addons.find(a => a.id === id).name}</a>`)}</dd>`).join("\n")}
  </dl>
</section>
<section class="addons" id="addons">
  <h2>${t.addons}</h2>
  ${note && `<p>${note}</p>`}
  <ul class="cards">
${addons
    .map((a, i) => {
        const cover = a.pictures.find(([name]) => name === a.cover);
        return `    <li class="card"><a href="${t.base}${a.id}/">
      <span class="paper${a.dark ? " dark" : ""}">${picture(a, a.cover, language, captionOf(cover), i > 2 ? ' loading="lazy"' : "")}</span>
      <h3>${icon(a, 40)}${esc(a.name)}</h3>
      <p>${esc(a.text[language])}</p>
    </a></li>`;
    })
    .join("\n")}
  </ul>
</section>
${contact(t, t.general)}`
    });

    for (const a of addons) {
        page(language, `${a.id}/`, {
            title: `${a.name} for Adobe Express`,
            description: a.text[language],
            main: `<section class="intro">
  <h1 class="named">${icon(a, 88)}${esc(a.name)}</h1>
  <p>${esc(a.more[language])}</p>
  <p class="status">${a.url ? `<a class="open" href="${esc(a.url)}">${t.open}</a>` : t.soon}</p>
</section>
<section class="gallery${a.wide ? " wide" : ""}">
  <h2>${t.gallery}</h2>
  <p>${t.made}</p>
  <div>
${a.pictures
    .map((p, i) => `    <figure><a class="paper${a.dark ? " dark" : ""}" href="/${pathOf(a, p[0], language)}">${picture(a, p[0], language, captionOf(p), i > 5 ? ' loading="lazy"' : "")}</a><figcaption>${esc(captionOf(p))}</figcaption></figure>`)
    .join("\n")}
  </div>
</section>
<section class="data">
  <h2>${t.data}</h2>
  <p>${t.dataText}</p>
  <p><a href="${t.base}#addons">${t.all}</a></p>
</section>
${contact(t, a.name)}`
        });
    }
}

const urls = ["en", "ko"].flatMap(l => ["", ...addons.map(a => `${a.id}/`)].map(path => `${SITE}${TEXT[l].base}${path}`));
writeFileSync(
    join(ROOT, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...urls, `${SITE}/privacy.html`].map(u => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`
);
console.log(urls.length, "pages");
