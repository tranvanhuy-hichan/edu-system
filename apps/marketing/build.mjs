import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { products, workflow, faq } from "./content.mjs";

const root = new URL("./", import.meta.url);
const output = new URL("./dist/", root);
const site = new URL(process.env.SITE_URL ?? "https://tranvanhuy-hichan.github.io/edu-system/");
if (site.protocol !== "https:" || site.search || site.hash || site.username || site.password) {
  throw new Error("SITE_URL must be a public HTTPS site address.");
}
if (!site.pathname.endsWith("/")) site.pathname += "/";
const repository = "https://github.com/tranvanhuy-hichan/edu-system";
const requestDemo = repository + "/issues/new?title=Y%C3%AAu%20c%E1%BA%A7u%20demo%20Edu%20System";
const siteTitle = "Edu System | Phần mềm quản lý trường học";
const siteDescription = "Edu System kết nối EduConnect, Cổng Đoàn, Thư viện và Dashboard lãnh đạo bằng Danh bạ học sinh chung và đăng nhập một lần.";
const text = (value) => String(value).replace(/[&<>"']/g, (character) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]
));
const absolute = (relative) => new URL(relative, site).href;
const imagePath = (product) => "assets/" + product.screenshot;

const icons = {
  brand: '<path d="M3 6.5c3.4-.9 6.4-.2 9 2 2.6-2.2 5.6-2.9 9-2v12c-3.4-.9-6.4-.2-9 2-2.6-2.2-5.6-2.9-9-2z"/><path d="M12 8.5v12M7 4l5-2 5 2"/>',
  school: '<path d="M3 10 12 3l9 7v10H3zm6 10v-6h6v6M8 10h.01M16 10h.01"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-3a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3M16 5a3 3 0 0 1 0 6m2 3a3 3 0 0 1 3 3v3"/>',
  book: '<path d="M3 5.5c4-1 6.5 0 9 2 2.5-2 5-3 9-2v13c-4-1-6.5 0-9 2-2.5-2-5-3-9-2zm9 2v13"/>',
  chart: '<path d="M3 4v16h18M8 15v-4m4 4V8m4 7V6m4 9v-3"/>',
  shield: '<path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
};
const icon = (name) => '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';

function brand(prefix) {
  return '<a class="brand" href="' + prefix + '" aria-label="Trang chủ Edu System"><span class="brand-mark">' + icon("brand") + '</span><span>Edu<span class="brand-accent"> System</span></span></a>';
}

function header(prefix, isHome) {
  const homeAnchor = (section) => (isHome ? "" : prefix) + "#" + section;
  return `<header class="site-header"><div class="container header-inner">
    ${brand(prefix)}
    <nav class="site-nav" aria-label="Điều hướng chính">
      <a href="${homeAnchor("ung-dung")}">Ứng dụng</a>
      <a href="${homeAnchor("quy-trinh")}">Cách vận hành</a>
      <a href="${homeAnchor("cau-hoi")}">Câu hỏi</a>
    </nav>
    <a class="button button-header" href="${text(requestDemo)}">Đăng ký demo</a>
  </div></header>`;
}

function footer(prefix) {
  return `<footer class="site-footer"><div class="container footer-inner">
    ${brand(prefix)}
    <nav aria-label="Liên kết cuối trang"><a href="${prefix}#ung-dung">Ứng dụng</a><a href="${repository}">GitHub</a><a href="${text(requestDemo)}">Liên hệ demo</a></nav>
  </div></footer>`;
}

function layout({ route, title, description, image = "assets/chia-se.png", body, prefix = "./", isHome = false, notFound = false }) {
  const canonical = absolute(route);
  const metadata = notFound ? "" : `
  <link rel="canonical" href="${canonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Edu System">
  <meta property="og:locale" content="vi_VN">
  <meta property="og:title" content="${text(title)}">
  <meta property="og:description" content="${text(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${absolute(image)}">
  <meta property="og:image:alt" content="Giao diện minh họa của Edu System">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${text(title)}">
  <meta name="twitter:description" content="${text(description)}">
  <meta name="twitter:image" content="${absolute(image)}">`;
  const structured = JSON.stringify({
    "@context": "https://schema.org",
    "@type": isHome ? "WebSite" : "WebPage",
    name: isHome ? "Edu System" : title,
    description,
    url: canonical,
    inLanguage: "vi",
    ...(isHome ? {
      about: { "@type": "SoftwareApplication", name: "Edu System", applicationCategory: "EducationalApplication", operatingSystem: "Web", url: canonical },
    } : {
      isPartOf: { "@type": "WebSite", name: "Edu System", url: site.href },
    }),
  }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f4fafb">
  <title>${text(title)}</title>
  <meta name="description" content="${text(description)}">
  <meta name="robots" content="${notFound ? "noindex" : "index, follow, max-image-preview:large"}">
  <link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}styles.css">${metadata}
  ${notFound ? "" : `<script type="application/ld+json">${structured}</script>`}
</head>
<body>
  <a class="skip" href="#noi-dung">Bỏ qua điều hướng</a>
  ${header(prefix, isHome)}
  <main id="noi-dung">${body}</main>
  ${footer(prefix)}
</body>
</html>`;
}

function screenshot(product, prefix, eager = false) {
  return `<figure class="app-preview">
    <div class="preview-bar"><span class="preview-icon">${icon(product.icon)}</span><span>${text(product.name)}</span><span class="preview-demo">Dữ liệu demo</span></div>
    <img src="${prefix + imagePath(product)}" alt="${text(product.alt)}" width="1440" height="900" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
  </figure>`;
}

function productCard(product) {
  return `<article class="product-card feature-${product.id}">
    <a class="card-image" href="./${product.id}/" aria-label="Khám phá ${text(product.name)}">
      <img src="./${imagePath(product)}" alt="${text(product.alt)}" width="1440" height="900" loading="lazy" decoding="async">
    </a>
    <div class="card-copy">
      <span class="product-icon">${icon(product.icon)}</span>
      <p class="audience">${text(product.audience)}</p>
      <h3><a href="./${product.id}/">${text(product.name)}</a></h3>
      <p>${text(product.summary)}</p>
      <a class="text-link" href="./${product.id}/">Xem ứng dụng<span class="sr-only"> ${text(product.name)}</span></a>
    </div>
  </article>`;
}

function callToAction() {
  return `<section class="container cta-section">
    <div class="cta-panel">
      <div><h2>Xem Edu System theo quy trình của trường bạn</h2>
        <p>Gửi yêu cầu qua GitHub để trao đổi về cách triển khai và các ứng dụng phù hợp với nhà trường.</p>
      </div>
      <a class="button button-primary" href="${text(requestDemo)}">Đăng ký demo</a>
    </div>
  </section>`;
}

const dashboard = products.find((product) => product.id === "dashboard");
const home = `
<section class="hero">
  <div class="container hero-grid">
    <div class="hero-copy">
      <h1>Quản lý trường học <em>với một Danh bạ chung</em></h1>
      <p>Edu System kết nối giáo vụ, Đoàn trường, Thư viện và Dashboard lãnh đạo. Mỗi bộ phận có ứng dụng theo nghiệp vụ và dùng chung hồ sơ học sinh, lớp học.</p>
      <div class="button-row"><a class="button button-primary" href="#ung-dung">Khám phá 4 ứng dụng</a><a class="button button-secondary" href="${text(requestDemo)}">Đăng ký demo</a></div>
      <div class="sso-note">${icon("shield")} Đăng nhập một lần khi dùng các ứng dụng liên thông</div>
    </div>
    <div class="hero-visual">${screenshot(dashboard, "./", true)}</div>
  </div>
</section>
<section id="ung-dung" class="section container">
  <div class="section-head"><h2>Ứng dụng cho từng bộ phận</h2><p>Khám phá giao diện và nghiệp vụ của bốn ứng dụng trong Edu System.</p></div>
  <div class="product-grid">${products.map(productCard).join("\n")}</div>
</section>
<section id="quy-trinh" class="workflow section">
  <div class="container workflow-grid">
    <div class="workflow-copy"><h2>Khi học sinh chuyển lớp</h2><p>Vị trí lớp mới được cập nhật một lần. Các bộ phận tiếp tục làm việc với cùng hồ sơ học sinh.</p></div>
    <ol>${workflow.map(([heading, description]) => `<li><div><h3>${text(heading)}</h3><p>${text(description)}</p></div></li>`).join("\n")}</ol>
  </div>
</section>
<section id="cau-hoi" class="section container faq-section">
  <div class="section-head"><h2>Câu hỏi thường gặp</h2></div>
  <div class="faq-list">${faq.map(([question, answer]) => `<details><summary>${text(question)}</summary><p>${text(answer)}</p></details>`).join("\n")}</div>
</section>
${callToAction()}`;

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL("public/", root), output, { recursive: true });

for (const relative of ["assets/favicon.svg", "assets/chia-se.png", ...products.map(imagePath)]) {
  await readFile(new URL(relative, output));
}

await writeFile(new URL("index.html", output), layout({
  route: "", title: siteTitle, description: siteDescription, body: home, isHome: true,
}));

for (const product of products) {
  const route = product.id + "/";
  const related = products.filter((other) => other.id !== product.id);
  const body = `<section class="detail-hero"><div class="container">
    <nav class="breadcrumbs" aria-label="Đường dẫn"><a href="../">Trang chủ</a><span>/</span><a href="../#ung-dung">Ứng dụng</a><span>/</span><span>${text(product.name)}</span></nav>
    <div class="detail-grid">
      <div><p class="audience">${text(product.audience)}</p><h1>${text(product.name)}</h1><p>${text(product.detail)}</p><a class="button button-primary" href="${text(requestDemo)}">Đăng ký demo</a></div>
      ${screenshot(product, "../", true)}
    </div>
  </div></section>
  <section class="section container"><div class="section-head"><h2>Nghiệp vụ chính</h2></div><div class="highlights">
    ${product.highlights.map(([name, description]) => `<article><h3>${text(name)}</h3><p>${text(description)}</p></article>`).join("\n")}
  </div></section>
  <section class="section container related"><h2>Ứng dụng cùng hệ thống</h2><div class="related-grid">
    ${related.map((other) => `<a href="../${other.id}/"><span class="product-icon">${icon(other.icon)}</span><span><strong>${text(other.name)}</strong><span>${text(other.summary)}</span></span></a>`).join("\n")}
  </div></section>`;
  await mkdir(new URL(route, output), { recursive: true });
  await writeFile(new URL(route + "index.html", output), layout({
    route, title: product.title, description: product.description, image: imagePath(product), body, prefix: "../",
  }));
}

const sitemap = ["", ...products.map((product) => product.id + "/")];
await writeFile(new URL("sitemap.xml", output), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((route) => `  <url><loc>${text(absolute(route))}</loc></url>`).join("\n")}
</urlset>
`);
await writeFile(new URL("robots.txt", output), `User-agent: *\nAllow: /\nSitemap: ${absolute("sitemap.xml")}\n`);
await writeFile(new URL(".nojekyll", output), "");
await writeFile(new URL("404.html", output), layout({
  route: "404.html", title: "Không tìm thấy trang | Edu System", description: siteDescription, notFound: true, prefix: site.pathname,
  body: `<section class="container section"><h1>Không tìm thấy trang</h1><a class="button button-primary" href="${site.pathname}">Về trang chủ</a></section>`,
}));
console.log(`Built ${sitemap.length} pages in ${fileURLToPath(output)}`);
