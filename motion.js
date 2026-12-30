// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Two lines, one change, wrong again
  const la = [...$("la").children], lb = [...$("lb").children];
  function scene(p) {
    const a = part(p, 0.68, 0.92) * 4, b = part(p, 0.12, 0.44) * 2, hop = (v) => -Math.abs(Math.sin(v * Math.PI)) * 12; la.forEach((g, i) => { const x = 232 + i * 86 - a * 86; g.setAttribute("transform", `translate(${x < 232 ? 232 - (232 - x) * 3 : x} ${290 + hop(a)})`); g.style.opacity = x < 232 - 24 ? 0 : 1; });
    lb.forEach((g, i) => { const x = 232 + i * 86 - b * 86; g.setAttribute("transform", `translate(${x < 232 ? 232 - (232 - x) * 3 : x} ${580 + hop(b)})`); g.style.opacity = x < 232 - 24 ? 0 : 1; });
    const c = part(p, 0.5, 0.64), e = c * c * (3 - 2 * c); $("me").setAttribute("transform", `translate(${490 + Math.sin(e * Math.PI) * 50 - e * 172} ${290 + e * 290})`); $("mm").setAttribute("d", p > 0.78 ? "M-12-130q8-8 16 0" : p > 0.6 ? "M-12-136q8 8 16 0" : "M-10-134h12"); $("cq").style.opacity = p > 0.72 ? 1 : 0;
  }
  const AT = [0, 0.27, 0.5, 0.76]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
