const characters = [
  {
    name: "Moss Guardian",
    role: "ARCHIVE ENTRY · 01",
    image: "images/moss-guardian.jpg",
    alt: "Moss Guardian: a rounded gray-brown living stone covered with moss and leaves",
    description: "A cute, rounded gray-brown living stone with green moss and small leaves.",
    ai: "[What the AI generated for this character]",
    mine: "[What I chose, edited, or redrew]",
    rejected: "[What I rejected and why]"
  },
  {
    name: "Fern Sprite",
    role: "ARCHIVE ENTRY · 02",
    image: "images/fern-sprite.jpg",
    alt: "Fern Sprite: a fairy-like character flying sideways with flowing hair",
    description: "A fairy-like character with closed eyes and an open mouth, flying sideways with flowing hair.",
    ai: "[What the AI generated for this character]",
    mine: "[What I chose, edited, or redrew]",
    rejected: "[What I rejected and why]"
  },
  {
    name: "Hollow-Eyed Wanderer",
    role: "ARCHIVE ENTRY · 03",
    image: "images/hollow-eyed-wanderer.jpg",
    alt: "Hollow-Eyed Wanderer character artwork",
    description: "A mysterious fantasy character with hollow eyes, created for the board game card collection.",
    ai: "[What the AI generated for this character]",
    mine: "[What I chose, edited, or redrew]",
    rejected: "[What I rejected and why]"
  },
  {
    name: "Character 04",
    role: "ARCHIVE ENTRY · 04",
    image: "",
    alt: "Character 04 artwork",
    description: "[Replace with the final character's name and description]",
    ai: "[What the AI generated for this character]",
    mine: "[What I chose, edited, or redrew]",
    rejected: "[What I rejected and why]"
  },
  {
    name: "Character 05",
    role: "ARCHIVE ENTRY · 05",
    image: "",
    alt: "Character 05 artwork",
    description: "[Replace with the final character's name and description]",
    ai: "[What the AI generated for this character]",
    mine: "[What I chose, edited, or redrew]",
    rejected: "[What I rejected and why]"
  }
];

// ------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const cardGrid = $("cardGrid");
const overlay = $("profileOverlay");
const profileImage = $("profileImage");
const profileArtWrap = $("profileArtWrap");
const profileName = $("profileName");
const profileRole = $("profileRole");
const profileDescription = $("profileDescription");
const profileFacts = $("profileFacts");
let lastFocused = null;

// Text in [square brackets] is a to-do marker; show it highlighted.
function setText(el, text) {
  el.textContent = "";
  if (typeof text === "string" && text.trim().startsWith("[")) {
    const s = document.createElement("span");
    s.className = "todo";
    s.textContent = text;
    el.appendChild(s);
  } else {
    el.textContent = text || "";
  }
}

function createCard(character, index) {
  const article = document.createElement("article");
  article.className = "character-card";

  const button = document.createElement("button");
  button.className = "card-button";
  button.type = "button";
  button.setAttribute("aria-label", `Turn over card ${index + 1}: ${character.name}`);

  const ratio = document.createElement("span");
  ratio.className = "card-ratio";

  const back = document.createElement("span");
  back.className = "card-face card-back";
  back.setAttribute("aria-hidden", "true");
  back.innerHTML = '<span class="back-corner top">✧</span><span class="back-corner bottom">✧</span><span class="back-label">THE ARCANE ARCHIVE</span>';

  const front = document.createElement("span");
  front.className = "card-face card-front";

  if (character.image) {
    const img = document.createElement("img");
    img.src = character.image;
    img.alt = character.alt;
    img.loading = "lazy";
    img.onerror = () => {
      front.textContent = "";
      const m = document.createElement("span");
      m.className = "missing-art";
      m.textContent = character.name.toUpperCase();
      front.appendChild(m);
    };
    front.appendChild(img);
  } else {
    const m = document.createElement("span");
    m.className = "missing-art";
    m.textContent = "ARTWORK COMING";
    front.appendChild(m);
  }

  ratio.append(back, front);
  button.appendChild(ratio);

  // First click turns the card over. Second click opens the profile.
  button.addEventListener("click", () => {
    if (!button.classList.contains("is-flipped")) {
      button.classList.add("is-flipped");
      button.setAttribute("aria-label", `Open story of ${character.name}`);
    } else {
      lastFocused = button;
      openProfile(character);
    }
  });

  const name = document.createElement("h3");
  name.className = "card-name";
  name.textContent = character.name;

  const number = document.createElement("span");
  number.className = "card-index";
  number.textContent = `CARD · 0${index + 1}`;

  const action = document.createElement("button");
  action.className = "card-action profile-link";
  action.type = "button";
  action.textContent = "View character details";
  action.addEventListener("click", () => {
    lastFocused = action;
    openProfile(character);
  });

  article.append(button, name, number, action);
  return article;
}

function openProfile(character) {
  profileName.textContent = character.name;
  profileRole.textContent = character.role;
  setText(profileDescription, character.description);

  profileFacts.textContent = "";
  [["What the AI did", character.ai], ["What I decided", character.mine], ["What I rejected", character.rejected]]
    .forEach(([label, value]) => {
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      setText(dd, value);
      profileFacts.append(dt, dd);
    });

  if (character.image) {
    profileImage.onerror = () => { profileArtWrap.hidden = true; };
    profileImage.src = character.image;
    profileImage.alt = character.alt;
    profileArtWrap.hidden = false;
  } else {
    profileImage.removeAttribute("src");
    profileArtWrap.hidden = true;
  }

  overlay.classList.add("is-open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  $("profileClose").focus();
}

function closeProfile() {
  overlay.classList.remove("is-open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (lastFocused) lastFocused.focus();
}

$("profileClose").addEventListener("click", closeProfile);
$("profileBack").addEventListener("click", closeProfile);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeProfile(); });

document.addEventListener("keydown", (e) => {
  if (!overlay.classList.contains("is-open")) return;
  if (e.key === "Escape") { closeProfile(); return; }
  if (e.key === "Tab") {           // keep keyboard focus inside the dialog
    const items = overlay.querySelectorAll("button");
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// ---------------- Intro ----------------
function enterArchive() {
  const intro = $("intro");
  const shell = $("siteShell");
  intro.classList.add("is-leaving");
  shell.classList.add("is-visible");
  shell.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "";
  const video = $("introVideo");
  if (video) video.pause();
  window.setTimeout(() => {
    intro.hidden = true;
    $("collection").scrollIntoView({ behavior: "smooth" });
  }, 900);
}
$("enterButton").addEventListener("click", enterArchive);
$("skipIntro").addEventListener("click", enterArchive);

document.body.style.overflow = "hidden";
renderCards();
function renderCards() {
  characters.forEach((c, i) => cardGrid.appendChild(createCard(c, i)));
}

const introVideo = $("introVideo");
if (introVideo) introVideo.play().catch(() => {});

// ---------------- Evidence images: graceful fallback ----------------
document.querySelectorAll(".evidence-img").forEach((img) => {
  img.addEventListener("error", () => {
    const ph = document.createElement("div");
    ph.className = "evidence-missing";
    ph.textContent = "IMAGE COMING";
    img.replaceWith(ph);
  });
});

// ---------------- Scroll reveal + active nav ----------------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  document.documentElement.classList.add("js-reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-in"));
}

const navLinks = document.querySelectorAll(".main-nav a");
if ("IntersectionObserver" in window) {
  const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => navIO.observe(s));
}

// ---------------- To-do checker (open the console, or add ?check to the URL) ----------------
window.addEventListener("load", () => {
  const left = document.querySelectorAll(".todo").length + characters.filter((c) =>
    [c.description, c.ai, c.mine, c.rejected].some((t) => (t || "").trim().startsWith("["))).length;
  if (left) console.info(`Arcane Archive: ${left} to-do placeholder(s) left. Search for "todo" or "[" before submitting.`);
  if (location.search.includes("check")) document.body.classList.add("show-todos");
});
