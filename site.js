// Mark the section in view in the top bar, so the page always says where you are.
const links = [...document.querySelectorAll('.topbar nav a[href^="#"]')];
const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
const seen = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      links.forEach((a) => a.removeAttribute("aria-current"));
      byId.get(e.target.id)?.setAttribute("aria-current", "true");
    }
  },
  { rootMargin: "-30% 0px -60% 0px" },
);
document.querySelectorAll("main section[id]").forEach((s) => seen.observe(s));
