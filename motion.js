const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const entrances = document.querySelectorAll(
  "#attivita div, #attivita img, .pair b, .below h2, #feste div, .party > div"
);
const layers = [...document.querySelectorAll(".hero, .pair")].map(
  (section) => ({
    section,
    images: section.querySelectorAll("img"),
    hero: section.classList.contains("hero"),
  })
);

// Keep content visible until it enters. Each section animates only once.
const observer = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    observer.unobserve(target);
    if (!reduced.matches && !target.matches(":focus-within"))
      target.classList.add("enter");
  }
});

let frame;
function paint() {
  frame = null;
  const height = innerHeight;
  const intensity = innerWidth <= 760 ? 0.6 : 1;
  const boxes = layers.map(({ section }) => section.getBoundingClientRect());
  layers.forEach(({ images, hero }, i) => {
    const box = boxes[i];
    if (box.bottom < 0 || box.top > height) return;
    // The top edge of the hero is outside the viewport before it starts moving.
    const delta = hero
      ? Math.max(0, -box.top) * 0.16
      : ((height - box.top * 2 - box.height) / (height + box.height)) *
        box.height *
        0.055;
    images.forEach((img, index) => {
      const offset =
        hero && innerWidth <= 760
          ? 15 * Math.tanh(delta / 25)
          : delta * intensity * (index ? -0.75 : 1);
      img.style.setProperty("--drift", offset.toFixed(2) + "px");
    });
  });
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(paint);
}
function configure() {
  if (reduced.matches) {
    observer.disconnect();
    removeEventListener("scroll", schedule);
    removeEventListener("resize", schedule);
    cancelAnimationFrame(frame);
    frame = null;
    entrances.forEach((el) => el.classList.remove("enter"));
    layers.forEach(({ images }) =>
      images.forEach((img) => img.style.removeProperty("--drift"))
    );
    return;
  }
  entrances.forEach((el) => observer.observe(el));
  if (!layers.length) return;
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  schedule();
}
reduced.addEventListener("change", configure);
configure();
