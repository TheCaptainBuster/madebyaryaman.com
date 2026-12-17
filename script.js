// 0–100% intro loader: progress waits at 90% until all page assets finish loading.
(() => {
  const overlay = document.querySelector("#site-loader");
  const progress = document.querySelector("#loader-progress");
  const bar = document.querySelector("#loader-bar");
  if (!overlay || !progress || !bar) return;

  const started = performance.now();
  let loaded = document.readyState === "complete";
  let finished = false;

  function tick(now) {
    if (finished) return;
    const elapsed = now - started;
    const stagedProgress = Math.min(90, Math.floor((elapsed / 1000) * 90));
    const value = loaded ? Math.min(100, stagedProgress + 10) : stagedProgress;
    progress.textContent = String(value);
    bar.style.width = `${value}%`;

    if (loaded && value === 100) {
      finished = true;
      window.setTimeout(() => overlay.classList.add("is-hidden"), 180);
      return;
    }
    requestAnimationFrame(tick);
  }

  if (!loaded) window.addEventListener("load", () => { loaded = true; }, { once: true });
  requestAnimationFrame(tick);
})();

// Artwork supplied for the portfolio. Case-study copy is intentionally left as a placeholder.
const projects = [
  { title: "Baat-Cheet", image: "assets/baat-cheet.webp", alt: "Baat-Cheet poster with a cyclist, vivid chromatic distortion, and bold Hindi lettering." },
  { title: "Tiredness", image: "assets/tiredness.webp", alt: "Black and white poster artwork with oversized red typography and a documentary-style street photograph." },
  { title: "Where Do I Belong", image: "assets/where-do-i-belong.webp", alt: "Grainy monochrome poster with a glowing solitary figure and bold blue lettering." },
  { title: "PAIN", image: "assets/pain.webp", alt: "High-contrast black and white typographic poster with oversized red lettering." },
  { title: "Apna Safar Soch Kar Chuno", image: "assets/apna-safar-soch-kar-chuno.webp", alt: "Textured yellow and black poster featuring a helmet and bold Hindi typography." }
];

const grid = document.querySelector("#work-grid");
const empty = document.querySelector("#work-empty");
const projectDialog = document.querySelector("#project-dialog");
const projectDialogContent = document.querySelector("#project-dialog-content");

function openProject(project, index) {
  if (!projectDialog || !projectDialogContent) return;
  projectDialogContent.replaceChildren();
  const hero = document.createElement("div");
  hero.className = "case-study-hero";
  const image = document.createElement("img");
  image.src = project.image; image.alt = project.alt; image.draggable = false;
  hero.append(image);

  const heading = document.createElement("div"); heading.className = "case-study-heading";
  const number = document.createElement("p"); number.className = "case-study-number";
  number.textContent = `PROJECT ${String(index + 1).padStart(2, "0")}`;
  const title = document.createElement("h2"); title.id = "project-dialog-title"; title.textContent = project.title;
  heading.append(number, title);

  const feelings = {
    "Baat-Cheet": "How life gives you that one person you can always lean on. Someone who loves you unconditionally, accepts you as you are, and never judges you.",
    "Tiredness": "How a man is always expected to provide, regardless of what he might be going through himself. His exhaustion is rarely acknowledged. Being tired is no excuse; he's expected to push through, every single time.",
    "Where Do I Belong": "Sometimes, your mind gets too loud, and the loneliness only amplifies it. You look around and see a world where everyone seems to have someone, while you find yourself with nobody.",
    "PAIN": "When the voices in your head become louder than ever, and you don't know how to deal with them. All that's left is numbness, exhaustion, and an intense rage towards the entire world.",
    "Apna Safar Soch Kar Chuno": "How we become a part of someone's journey without them even knowing it. Our actions leave traces in lives we may never fully understand. Choose your own journey wisely."
  };
  const details = document.createElement("div"); details.className = "case-study-details";
  const section = document.createElement("section"); section.className = "case-study-detail";
  const subhead = document.createElement("h3"); subhead.textContent = "THE FEELING";
  const paragraph = document.createElement("p"); paragraph.textContent = feelings[project.title] || "";
  section.append(subhead, paragraph);
  details.append(section);
  projectDialogContent.append(heading, details);
  // Reset scroll on every open so a new project always starts at the top.
  projectDialog.classList.remove("is-closing");
  projectDialog.scrollTop = 0;
  projectDialog.showModal();
  projectDialog.scrollTop = 0;
  requestAnimationFrame(() => { projectDialog.scrollTop = 0; });
  document.body.classList.add("dialog-open");
}

let closeTimer;
function closeProject() {
  if (!projectDialog?.open || projectDialog.classList.contains("is-closing")) return;
  projectDialog.classList.add("is-closing");
  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(() => {
    if (projectDialog.open) projectDialog.close();
    projectDialog.classList.remove("is-closing");
  }, 320);
}

function renderProjects() {
  if (!grid) return;
  grid.replaceChildren(); if (empty) empty.hidden = projects.length > 0;
  projects.forEach((project, index) => {
    const card = document.createElement("article"); card.className = "project-card reveal";
    card.style.setProperty("--project-index", index);
    const open = document.createElement("button"); open.className = "project-open"; open.type = "button";
    open.setAttribute("aria-label", `Open ${project.title} case study`);
    const imageWrap = document.createElement("span"); imageWrap.className = "project-image-wrap";
    const image = document.createElement("img"); image.className = "project-image";
    image.src = project.image; image.alt = project.alt; image.loading = index === 0 ? "eager" : "lazy";
    image.decoding = "async"; image.draggable = false; imageWrap.append(image);
    const meta = document.createElement("span"); meta.className = "project-meta";
    const title = document.createElement("span"); title.className = "project-title"; title.textContent = project.title;
    const action = document.createElement("span"); action.className = "project-action"; action.textContent = "VIEW CASE STUDY ↗";
    meta.append(title, action); open.append(imageWrap, meta);
    open.addEventListener("click", () => openProject(project, index));
    card.append(open); grid.append(card);
  });
}

if (projectDialog) {
  projectDialog.querySelector(".project-dialog-close")?.addEventListener("click", closeProject);
  projectDialog.addEventListener("click", event => { if (event.target === projectDialog) closeProject(); });
  projectDialog.addEventListener("cancel", event => { event.preventDefault(); closeProject(); });
  projectDialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    projectDialog.classList.remove("is-closing");
  });
}

// Animate every accordion open/close explicitly so the reveal replays on every interaction.
const feelingSteps = [...document.querySelectorAll(".feeling-step")];

function animateStep(step, shouldOpen) {
  const panel = step.querySelector(".step-panel");
  if (!panel) return;

  if (panel._stepAnimation) {
    panel._stepAnimation.cancel();
    panel._stepAnimation = null;
  }

  const currentHeight = panel.getBoundingClientRect().height;

  if (shouldOpen) {
    step.open = true;
    panel.style.height = "auto";
    const targetHeight = panel.scrollHeight;
    panel.style.height = `${currentHeight}px`;
    panel.style.overflow = "hidden";

    const animation = panel.animate(
      [{ height: `${currentHeight}px` }, { height: `${targetHeight}px` }],
      { duration: 420, easing: "cubic-bezier(.2,.7,.2,1)" }
    );
    panel._stepAnimation = animation;
    animation.onfinish = () => {
      if (step.open && panel._stepAnimation === animation) {
        panel.style.height = "auto";
        panel.style.overflow = "";
        panel._stepAnimation = null;
      }
    };
  } else {
    const animation = panel.animate(
      [{ height: `${currentHeight}px` }, { height: "0px" }],
      { duration: 340, easing: "cubic-bezier(.4,0,.2,1)" }
    );
    panel._stepAnimation = animation;
    animation.onfinish = () => {
      if (panel._stepAnimation === animation) {
        step.open = false;
        panel.style.height = "0px";
        panel.style.overflow = "hidden";
        panel._stepAnimation = null;
      }
    };
  }
}

feelingSteps.forEach(step => {
  const panel = step.querySelector(".step-panel");
  if (step.open) {
    panel.style.height = "auto";
  } else {
    panel.style.height = "0px";
    panel.style.overflow = "hidden";
  }

  step.querySelector("summary").addEventListener("click", event => {
    event.preventDefault();
    const shouldOpen = !step.open;

    if (shouldOpen) {
      feelingSteps.forEach(other => {
        if (other !== step && other.open) animateStep(other, false);
      });
    }
    animateStep(step, shouldOpen);
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();
renderProjects();

// Reveal content as it enters the viewport; never leave the footer or key copy hidden.
function setupScrollReveals() {
  const targets = document.querySelectorAll(
    ".hero > *, .split-heading, .split-content, .project-card"
  );
  if (!("IntersectionObserver" in window)) {
    targets.forEach(target => target.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -25px 0px" });

  targets.forEach((target, index) => {
    target.classList.add("reveal");
    if (index % 2) target.classList.add("reveal-delay-1");
    observer.observe(target);
  });
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupScrollReveals, { once: true });
} else {
  setupScrollReveals();
}
