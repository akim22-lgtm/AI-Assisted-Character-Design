const characters = [
  {
    name: "Moss Guardian",
    role: "ARCHIVE ENTRY · 01",
    image: "images/moss-guardian.jpg",
    description: "A rounded, gray-brown living stone covered with green moss and small leaves.",
    alt: "Moss Guardian character artwork"
  },
  {
    name: "Fern Sprite",
    role: "ARCHIVE ENTRY · 02",
    image: "images/fern-sprite.jpg",
    description: "A fairy-like character with closed eyes and an open mouth, flying sideways with flowing hair.",
    alt: "Fern Sprite character artwork"
  },
  {
    name: "Hollow-Eyed Wanderer",
    role: "ARCHIVE ENTRY · 03",
    image: "images/hollow-eyed-wanderer.jpg",
    description: "A mysterious fantasy character created for the digital character card collection.",
    alt: "Hollow-Eyed Wanderer character artwork"
  },
  {
    name: "Supporting Character 04",
    role: "ARCHIVE ENTRY · 04",
    image: "",
    description: "Replace this placeholder with the final character's description.",
    alt: "Artwork for supporting character four"
  },
  {
    name: "Supporting Character 05",
    role: "ARCHIVE ENTRY · 05",
    image: "",
    description: "Replace this placeholder with the final character's description.",
    alt: "Artwork for supporting character five"
  }
];

const cardGrid = document.getElementById("cardGrid");
const overlay = document.getElementById("profileOverlay");
const profileImage = document.getElementById("profileImage");
const profileName = document.getElementById("profileName");
const profileRole = document.getElementById("profileRole");
const profileDescription = document.getElementById("profileDescription");
let lastFocusedCard = null;

function createCard(character, index) {
  const article = document.createElement("article");
  article.className = "character-card";

  const button = document.createElement("button");
  button.className = "card-button";
  button.type = "button";
  button.setAttribute("aria-label", `Turn over card: ${character.name}`);
  button.setAttribute("aria-pressed", "false");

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
      front.innerHTML = '<span class="missing-art">ADD CHARACTER ARTWORK</span>';
    };
    front.appendChild(img);
  } else {
    const placeholder = document.createElement("span");
    placeholder.className = "missing-art";
    placeholder.textContent = "CHARACTER ARTWORK";
    front.appendChild(placeholder);
  }

  ratio.append(back, front);
  button.appendChild(ratio);

  button.addEventListener("click", () => {
    const isFlipped = button.classList.toggle("is-flipped");
    button.setAttribute("aria-pressed", String(isFlipped));
    button.setAttribute("aria-label", isFlipped
      ? `Open details for ${character.name}`
      : `Turn over card: ${character.name}`);
    if (isFlipped) {
      lastFocusedCard = button;
    }
  });

  // The first click reveals the character. A second click opens the profile.
  // This lets visitors see the front of the card before opening its details.
  button.addEventListener("dblclick", () => openProfile(character));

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
    lastFocusedCard = button;
    openProfile(character);
  });

  article.append(button, name, number, action);
  return article;
}

function renderCards() {
  characters.forEach((character, index) => {
    cardGrid.appendChild(createCard(character, index));
  });
}

function openProfile(character) {
  profileName.textContent = character.name;
  profileRole.textContent = character.role;
  profileDescription.textContent = character.description;
  if (character.image) {
    profileImage.src = character.image;
    profileImage.alt = character.alt;
    profileImage.style.display = "block";
  } else {
    profileImage.removeAttribute("src");
    profileImage.alt = "Artwork not added yet";
    profileImage.style.display = "none";
  }
  overlay.classList.add("is-open");
  overlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("profileClose").focus();
}

function closeProfile() {
  overlay.classList.remove("is-open");
  overlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  if (lastFocusedCard) lastFocusedCard.focus();
}

document.getElementById("profileClose").addEventListener("click", closeProfile);
document.getElementById("profileBack").addEventListener("click", closeProfile);
overlay.addEventListener("click", (event) => {
  if (event.target === overlay) closeProfile();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && overlay.classList.contains("is-open")) closeProfile();
});

function enterArchive() {
  const intro = document.getElementById("intro");
  const shell = document.getElementById("siteShell");
  intro.classList.add("is-leaving");
  shell.classList.add("is-visible");
  shell.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "";
  const video = document.getElementById("introVideo");
  if (video) video.pause();
  window.setTimeout(() => {
    intro.hidden = true;
    document.getElementById("collection").scrollIntoView({ behavior: "smooth" });
  }, 1000);
}

document.getElementById("enterButton").addEventListener("click", enterArchive);
document.getElementById("skipIntro").addEventListener("click", enterArchive);

// Start at the intro. The main site becomes available after the visitor enters.
document.body.style.overflow = "hidden";
renderCards();

// If autoplay is blocked or the video file is not present, the poster/CSS background remains visible.
const introVideo = document.getElementById("introVideo");
if (introVideo) {
  introVideo.play().catch(() => {
    // Muted autoplay may be blocked by the browser; the static background remains as fallback.
  });
}

