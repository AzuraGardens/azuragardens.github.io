// AZURA GARDENS — interactions (ES module, sans dépendance)
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* En-tête : état au défilement + barre mobile */
const header = $("[data-header]");
const mobileBar = $(".mobile-bar");
const onScroll = () => {
  const y = window.scrollY;
  header?.classList.toggle("is-scrolled", y > 40);
  mobileBar?.classList.toggle("is-visible", y > 420);
};
onScroll();
addEventListener("scroll", onScroll, { passive: true });

/* Menu mobile */
const toggle = $("[data-menu-toggle]");
const menu = $("[data-menu]");
const setMenu = (open) => {
  toggle.setAttribute("aria-expanded", String(open));
  menu.classList.toggle("is-open", open);
  document.body.classList.toggle("menu-open", open);
};
toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
menu?.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
addEventListener("keydown", (e) => e.key === "Escape" && toggle?.getAttribute("aria-expanded") === "true" && (setMenu(false), toggle.focus()));
matchMedia("(min-width: 1061px)").addEventListener("change", (e) => e.matches && setMenu(false));

/* Apparition au défilement */
const reveals = $$(".reveal");
const inView = (el) => el.getBoundingClientRect().top < innerHeight * 0.95;
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => en.isIntersecting && (en.target.classList.add("is-in"), io.unobserve(en.target))),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );
  // ce qui est déjà visible apparaît tout de suite, le reste au défilement
  reveals.forEach((el) => (inView(el) ? el.classList.add("is-in") : io.observe(el)));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}

/* Avant / après */
$$("[data-ba]").forEach((ba) => {
  const range = $("input[type=range]", ba);
  const labels = $$(".ba-label", ba);
  const update = () => {
    const v = Number(range.value);
    ba.style.setProperty("--pos", v + "%");
    labels[0] && (labels[0].style.opacity = v < 12 ? 0 : 1);
    labels[1] && (labels[1].style.opacity = v > 88 ? 0 : 1);
  };
  range.addEventListener("input", update);
  update();
  // petite animation d'invitation quand le comparateur apparaît
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const hint = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      hint.disconnect();
      const frames = [50, 32, 68, 50];
      frames.forEach((v, i) => setTimeout(() => { if (!ba.dataset.touched) { range.value = v; update(); } }, 500 + i * 450));
      ba.style.transition = "";
    }, { threshold: 0.5 });
    hint.observe(ba);
    range.addEventListener("pointerdown", () => (ba.dataset.touched = "1"), { once: true });
  }
});

/* Galerie + visionneuse */
const gallery = $$("[data-lightbox]");
if (gallery.length) {
  const dlg = document.createElement("dialog");
  dlg.className = "lightbox";
  dlg.setAttribute("aria-label", "Visionneuse de photos");
  dlg.innerHTML = `<figure><img alt=""><p></p></figure>
    <button class="lb-btn lb-close" type="button" aria-label="Fermer">✕</button>
    <button class="lb-btn lb-prev" type="button" aria-label="Photo précédente">←</button>
    <button class="lb-btn lb-next" type="button" aria-label="Photo suivante">→</button>`;
  document.body.append(dlg);
  const img = $("img", dlg), cap = $("p", dlg);
  let i = 0;
  const show = (n) => {
    i = (n + gallery.length) % gallery.length;
    const a = gallery[i];
    img.src = a.href;
    img.alt = $("img", a)?.alt || "";
    cap.textContent = a.dataset.caption || "";
  };
  gallery.forEach((a, n) => a.addEventListener("click", (e) => { e.preventDefault(); show(n); dlg.showModal(); }));
  $(".lb-close", dlg).onclick = () => dlg.close();
  $(".lb-prev", dlg).onclick = () => show(i - 1);
  $(".lb-next", dlg).onclick = () => show(i + 1);
  dlg.addEventListener("click", (e) => e.target === dlg && dlg.close());
  dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(i - 1); if (e.key === "ArrowRight") show(i + 1); });
  let x0 = null;
  dlg.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  dlg.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
}

/* Simulateur crédit d'impôt */
const calc = $("[data-calc]");
if (calc) {
  const eur = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const input = $("input", calc);
  const CEILING = 5000; // plafond de dépenses « petits travaux de jardinage » par foyer et par an
  const render = () => {
    const amount = Number(input.value);
    const credit = Math.min(amount, CEILING) * 0.5;
    $("[data-out=amount]", calc).textContent = eur.format(amount);
    $("[data-out=invoice]", calc).textContent = eur.format(amount);
    $("[data-out=credit]", calc).textContent = "− " + eur.format(credit);
    $("[data-out=rest]", calc).textContent = eur.format(amount - credit);
    $("[data-out=cap]", calc).hidden = amount <= CEILING;
  };
  input.addEventListener("input", render);
  render();
}

/* Formulaire de devis */
const form = $("[data-quote-form]");
if (form) {
  const drop = $(".dropzone", form);
  const files = $("input[type=file]", form);
  const previews = $(".previews", form);
  const renderPreviews = () => {
    previews.replaceChildren(
      ...[...files.files].slice(0, 8).map((f) => {
        const im = new Image();
        im.alt = f.name;
        im.src = URL.createObjectURL(f);
        return im;
      })
    );
  };
  files?.addEventListener("change", renderPreviews);
  ["dragenter", "dragover"].forEach((t) => drop?.addEventListener(t, () => drop.classList.add("is-over")));
  ["dragleave", "drop"].forEach((t) => drop?.addEventListener(t, () => drop.classList.remove("is-over")));

  // Pré-sélection de la prestation via ?prestation=
  const pre = new URLSearchParams(location.search).get("prestation");
  if (pre) { const sel = $("select[name=prestation]", form); [...sel.options].some((o) => (o.value === pre ? (sel.value = pre, true) : false)); }

  form.addEventListener("submit", async (e) => {
    const endpoint = form.dataset.endpoint;
    const status = $(".form-status", form);
    if (!form.checkValidity()) return;
    const d = new FormData(form);
    if (endpoint) {
      // Envoi réel (FormSubmit / Formspree…) : soumission native multipart, photos incluses.
      form.action = endpoint;
      return;
    }
    // Pas encore de service d'envoi configuré : on prépare le message pour WhatsApp / SMS.
    e.preventDefault();
    const msg =
      `Bonjour AZURA GARDENS, je souhaite un devis.\n\n` +
      `Nom : ${d.get("nom")}\nTéléphone : ${d.get("telephone")}\nE-mail : ${d.get("email")}\n` +
      `Ville du chantier : ${d.get("ville")}\nPrestation : ${d.get("prestation")}\n\nProjet : ${d.get("message")}`;
    const nb = files?.files.length || 0;
    $("[data-wa]", status).href = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(msg)}`;
    $("[data-sms]", status).href = `sms:${form.dataset.phone}?&body=${encodeURIComponent(msg)}`;
    $("[data-photos]", status).hidden = nb === 0;
    status.classList.add("is-visible");
    status.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

$$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
