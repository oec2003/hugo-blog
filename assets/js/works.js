(() => {
  const root = document.querySelector(".portfolio");
  if (!root) return;
  const slides = [...root.querySelectorAll(".slide")];
  const controls = root.querySelector(".switcher");
  let current = 0;
  function showSlide(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => slide.hidden = i !== current);
    controls.querySelector("span").textContent = (current + 1) + " / " + slides.length;
  }
  controls.querySelectorAll("button").forEach((button, i) => {
    button.onclick = () => showSlide(current + (i ? 1 : -1));
  });
  showSlide(0);
  controls.hidden = slides.length < 2;

  const filters = root.querySelector(".filters");
  const buttons = filters.querySelectorAll("button");
  const groups = root.querySelectorAll(".collection");
  buttons.forEach((button, i) => {
    button.onclick = () => {
      buttons.forEach(other => other.setAttribute("aria-pressed", other === button));
      groups.forEach((group, j) => group.hidden = i !== 0 && i !== j + 1);
    };
  });
  filters.hidden = false;

  const viewer = root.querySelector(".viewer");
  function setupGallery(content) {
    const gallery = content.querySelector(".gallery");
    const nav = content.querySelector(".gallery-nav");
    if (!nav) return;
    const frames = gallery.querySelectorAll("figure");
    const dots = nav.querySelectorAll(".dot");
    const description = content.querySelector(".info p");
    const overview = description.textContent;
    let index = 0;
    function select(next) {
      index = (next + frames.length) % frames.length;
      frames.forEach((frame, i) => frame.hidden = i !== index);
      description.textContent = index === 0 ? overview : frames[index].dataset.caption;
      dots.forEach((dot, i) => dot.setAttribute("aria-current", i === index));
    }
    nav.firstElementChild.onclick = () => select(index - 1);
    nav.lastElementChild.onclick = () => select(index + 1);
    dots.forEach((dot, i) => dot.onclick = () => select(i));
    gallery.onpointerdown = event => {
      if (!event.isPrimary || !event.target.closest(".frame")) return;
      gallery.setPointerCapture(event.pointerId);
      gallery.onlostpointercapture = () => { gallery.onpointerup = null; };
      gallery.onpointerup = end => {
        if (end.pointerId !== event.pointerId) return;
        const dx = end.clientX - event.clientX;
        if (Math.abs(dx) > Math.max(40, Math.abs(end.clientY - event.clientY))) {
          select(index + (dx < 0 ? 1 : -1));
        }
      };
    };
    viewer.onkeydown = event => {
      event.stopPropagation();
      if (event.key === "ArrowLeft") select(index - 1);
      if (event.key === "ArrowRight") select(index + 1);
    };
    select(0);
    nav.hidden = false;
  }

  function openWork(work) {
    const content = work.querySelector(".work-body").cloneNode(true);
    content.querySelector("h3").id = "work-title";
    viewer.querySelector(":scope > div").replaceChildren(content);
    viewer.onkeydown = event => event.stopPropagation();
    setupGallery(content);
    viewer.showModal();
    viewer.scrollTop = 0;
  }
  root.querySelectorAll("summary").forEach(trigger => {
    trigger.setAttribute("aria-haspopup", "dialog");
    const work = trigger.parentElement;
    trigger.onblur = () => work.classList.remove("pointer-opened");
    trigger.onclick = event => {
      event.preventDefault();
      openWork(work);
      // showModal() blurs the trigger before focus returns on close.
      work.classList.toggle("pointer-opened", event.detail > 0);
    };
  });
  slides.forEach(slide => slide.onclick = () => openWork(document.getElementById(slide.dataset.open)));
  viewer.onclick = event => {
    if (event.target === viewer) viewer.close();
  };
})();
