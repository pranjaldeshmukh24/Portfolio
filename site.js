"use strict";
const el = (id) => document.getElementById(id);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const subButtons = all(".submenu-trigger");
function closeMenu(except = null) {
  for (const btn of subButtons)
    if (btn !== except) {
      el(btn.getAttribute("aria-controls")).hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
}
for (const btn of subButtons)
  btn.addEventListener("click", () => {
    closeMenu(btn);
    const menu = el(btn.getAttribute("aria-controls"));
    menu.hidden = !menu.hidden;
    btn.setAttribute("aria-expanded", String(!menu.hidden));
    if (!menu.hidden) {
      const left = btn.parentElement.getBoundingClientRect().left;
      menu.style.left =
        Math.max(8, Math.min(left, document.documentElement.clientWidth - menu.offsetWidth - 8)) + "px";
    }
  });
document.addEventListener("click", (e) => {
  if (!e.target.closest(".submenu-trigger")) closeMenu();
});
document.addEventListener("focusin", (e) => {
  if (!e.target.closest(".nav-item")) closeMenu();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const btn = subButtons.find((n) => n.getAttribute("aria-expanded") === "true");
    if (btn) {
      closeMenu();
      btn.focus();
    }
  }
});
el("navigation").addEventListener("scroll", () => closeMenu());
all("[data-alt]").forEach((control) =>
  control.addEventListener("click", () => {
    const area = el(control.getAttribute("aria-controls")),
      label = control.querySelector("span");
    area.hidden = !area.hidden;
    control.setAttribute("aria-expanded", String(!area.hidden));
    [label.textContent, control.dataset.alt] = [control.dataset.alt, label.textContent];
    if (area.hidden && control.getBoundingClientRect().top < 100) control.scrollIntoView({ block: "center" });
  }),
);
all("[data-flip]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const text = el(btn.getAttribute("aria-controls"));
    text.hidden = !text.hidden;
    btn.setAttribute("aria-expanded", String(!text.hidden));
  }),
);
const tabs = all("[role=tab]");
function activate(tab) {
  tabs.forEach((t) => {
    const active = t === tab;
    t.tabIndex = active ? 0 : -1;
    t.setAttribute("aria-selected", String(active));
    el(t.getAttribute("aria-controls")).hidden = !active;
  });
}
tabs.forEach((t, i) => {
  t.addEventListener("click", () => activate(t));
  t.addEventListener("keydown", (evt) => {
    const keys = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (Object.hasOwn(keys, evt.key)) {
      evt.preventDefault();
      const next = tabs[keys[evt.key]];
      activate(next);
      next.focus();
    }
  });
});
function openReader(d) {
  if (d.open) return;
  d.showModal();
  d.scrollTop = 0;
}
all("[data-reader]").forEach((btn) =>
  btn.addEventListener("click", () => openReader(el(btn.dataset.reader))),
);
all('#projects a[href^="#case-"]').forEach((btn) =>
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    openReader(el("reader-" + btn.hash.slice(1)));
  }),
);
all("dialog").forEach((d) => {
  d.querySelector("[data-close]").addEventListener("click", () => d.close());
  d.addEventListener("click", (evt) => {
    const r = d.getBoundingClientRect();
    if (
      evt.target === d &&
      (evt.clientX < r.left || evt.clientX > r.right || evt.clientY < r.top || evt.clientY > r.bottom)
    )
      d.close();
  });
});
for (const box of all(".carousel")) {
  const rail = box.querySelector(".rail"),
    cards = Array.from(rail.children);
  const nav = box.querySelector(".transport"),
    status = nav.querySelector("span");
  let first = 0,
    start = null;
  function paint(step = 0) {
    const count = cards.length;
    const slots = window.matchMedia("(min-width: 48rem)").matches
      ? 3
      : window.matchMedia("(min-width: 40rem)").matches
        ? 2
        : 1;
    first = (first + step + count) % count;
    for (let k = 0; k < count; k++) {
      const item = cards[(first + k) % count];
      item.hidden = k >= slots;
      rail.append(item);
    }
    nav.hidden = slots >= count;
    status.textContent = first + 1 + " / " + count;
  }
  all("[data-step]", box).forEach((btn) =>
    btn.addEventListener("click", () => paint(Number(btn.dataset.step))),
  );
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const n = e.key === "ArrowLeft" ? -1 : 1;
      const keyTarget = nav.querySelector('[data-step="' + n + '"]');
      paint(n);
      keyTarget.focus({ preventScroll: true });
    }
  });
  rail.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches[0];
    },
    { passive: true },
  );
  rail.addEventListener(
    "touchend",
    (e) => {
      if (!start || nav.hidden) return;
      const end = e.changedTouches[0],
        dx = start.clientX - end.clientX,
        dy = start.clientY - end.clientY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) paint(Math.sign(dx));
      start = null;
    },
    { passive: true },
  );
  for (const query of ["(min-width:40rem)", "(min-width:48rem)"])
    window.matchMedia(query).addEventListener("change", () => paint());
  paint();
}
function deepLink() {
  const id = location.hash.slice(1),
    tab = el("tab-" + id);
  if (tab) {
    activate(tab);
    el("my-journey").scrollIntoView();
  }
  if (id.startsWith("case-") && el("reader-" + id)) openReader(el("reader-" + id));
}
window.addEventListener("hashchange", deepLink);
window.addEventListener("resize", () => closeMenu());
deepLink();
