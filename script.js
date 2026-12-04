const characters = [
  {
    name: "Moss Guardian", role: "ARCHIVE ENTRY · 01",
    image: "images/moss-guardian.png", alt: "Moss Guardian character artwork",
    description: "A rounded, gray-brown living stone covered with green moss and small leaves.",
    story: "Long ago, a forgotten stone stood beside an old forest path. Moss and tiny plants slowly covered its surface until the stone awakened. Now it watches over paths that have disappeared from maps, quietly guiding lost travelers toward safety."
  },
  {
    name: "Fern Sprite", role: "ARCHIVE ENTRY · 02",
    image: "images/fern-sprite.png", alt: "Fern Sprite character artwork",
    description: "A fairy-like character with closed eyes and an open mouth, flying sideways with flowing hair.",
    story: "A small forest spirit once crossed an ancient boundary to protect a fading flower. Since then, she has drifted between dreams and the waking forest, following the places where forgotten wishes take root. Some say the flower she saved still remembers her."
  },
  {
    name: "Hollow-Eyed Wanderer", role: "ARCHIVE ENTRY · 03",
    image: "images/hollow-eyed-wanderer.png", alt: "Hollow-Eyed Wanderer character artwork",
    description: "A mysterious fantasy character created for the digital character card collection.",
    story: "The Wanderer travels through abandoned places, collecting fragments of stories left behind by their former inhabitants. Their empty gaze hides a missing memory of their own. They continue searching, unsure whether the memory belongs to someone they once knew—or to themselves."
  },
  {
  name: "Moonlit Koi Keeper", role: "ARCHIVE ENTRY · 04",
  image: "images/moonlit-koi-keeper.png", alt: "Moonlit Koi Keeper character artwork",
  description: "A mysterious guardian connected to moonlit waters and the quiet magic of koi fish.",
  story: "Beneath the silver light of the moon, a quiet keeper watches over a hidden pond where koi carry forgotten wishes. It is said that each fish holds a fragment of a memory, drifting through the water until someone is ready to remember. The keeper protects these delicate memories, guiding lost wishes toward the people who need them most."
},
{
  name: "Puffcap Alchemist", role: "ARCHIVE ENTRY · 05",
  image: "images/puffcap-alchemist.png", alt: "Puffcap Alchemist character artwork",
  description: "A curious alchemist who studies enchanted mushrooms and the secrets hidden within the forest.",
  story: "Deep in an ancient forest, a curious alchemist discovered that ordinary mushrooms could hold extraordinary magic. After years of experimenting with mysterious spores and forgotten recipes, they created potions capable of revealing hidden paths and awakening sleeping plants. Their little workshop is filled with bubbling bottles, glowing mushrooms, and secrets waiting to be discovered."
}
];

const $ = (selector, root = document) => root.querySelector(selector);
const cardGrid = $("#cardGrid");
const profileOverlay = $("#profileOverlay");
let lastFocusedElement = null;
const cardFlipTimers = new Map();
const CARD_AUTO_FLIP_DELAY = 30000;

function imageOrFallback(src, alt, className = "") {
  return `<img class="${className}" src="${src}" alt="${alt}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'missing-art',textContent:'ARTWORK COMING SOON'}))">`;
}

function renderCharacters() {
  cardGrid.innerHTML = characters.map((character, index) => `
    <article class="character-card">
      <button class="card-button" type="button" aria-label="Turn over ${character.name}" aria-pressed="false" data-card="${index}">
        <span class="card-ratio">
          <span class="card-face card-back" aria-hidden="true"></span>
          <span class="card-face card-front">${imageOrFallback(character.image, character.alt)}</span>
        </span>
      </button>
      <h3 class="card-name">${character.name}</h3>
      <span class="card-index">NO. 0${index + 1}</span>
      <span class="card-action"><button class="profile-link" type="button" data-profile="${index}">View character details</button></span>
    </article>
  `).join("");
}

function openProfile(index) {
  const character = characters[index];
  if (!character) return;

  lastFocusedElement = document.activeElement;

  $("#profileRole").textContent = character.role;
  $("#profileName").textContent = character.name;
  $("#profileDescription").textContent = character.description;
  $("#profileStory").textContent = character.story;

  const img = $("#profileImage");
  const artWrap = img.parentElement;


  const oldFallback = artWrap.querySelector(".missing-art");
  if (oldFallback) oldFallback.remove();

  img.style.display = "block";
  img.alt = character.alt;

  img.onerror = () => {
    img.style.display = "none";

    const fallback = document.createElement("div");
    fallback.className = "missing-art";
    fallback.textContent = "ARTWORK COMING SOON";

    artWrap.appendChild(fallback);
  };

  img.src = character.image;

  profileOverlay.classList.add("is-open");
  profileOverlay.setAttribute("aria-hidden", "false");
  $("#profileClose").focus();
}
function closeProfile() {
  profileOverlay.classList.remove("is-open");
  profileOverlay.setAttribute("aria-hidden", "true");
  if (lastFocusedElement) lastFocusedElement.focus();
}


cardGrid.addEventListener("click", event => {
  const profileButton = event.target.closest("[data-profile]");

  if (profileButton) {
    openProfile(Number(profileButton.dataset.profile));
    return;
  }

  const cardButton = event.target.closest(".card-button");

  if (!cardButton) return;

  const index = Number(cardButton.dataset.card);
  const character = characters[index];

  if (!character || cardButton.dataset.animating === "true") return;

  if (cardFlipTimers.has(cardButton)) {
    clearTimeout(cardFlipTimers.get(cardButton));
    cardFlipTimers.delete(cardButton);
  }

  const flipped = !cardButton.classList.contains("is-flipped");

  cardButton.classList.toggle("is-flipped", flipped);
  cardButton.setAttribute("aria-pressed", String(flipped));
  cardButton.setAttribute(
    "aria-label",
    `${flipped ? "Turn back" : "Turn over"} ${character.name}`
  );

  cardButton.dataset.animating = "true";

  setTimeout(() => {
    cardButton.dataset.animating = "false";
  }, 850);

  if (flipped) {
    const timer = setTimeout(() => {
      cardButton.classList.remove("is-flipped");
      cardButton.setAttribute("aria-pressed", "false");
      cardButton.setAttribute("aria-label", `Turn over ${character.name}`);
      cardFlipTimers.delete(cardButton);

      cardButton.dataset.animating = "true";
      setTimeout(() => {
        cardButton.dataset.animating = "false";
      }, 850);
    }, CARD_AUTO_FLIP_DELAY);

    cardFlipTimers.set(cardButton, timer);
  }
});


$("#profileClose").addEventListener("click", closeProfile);
$("#profileBack").addEventListener("click", closeProfile);
profileOverlay.addEventListener("click", event => {
  if (event.target === profileOverlay) closeProfile();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && profileOverlay.classList.contains("is-open")) closeProfile();
});

function enterArchive() {
  $("#intro").classList.add("is-leaving");
  $("#siteShell").classList.add("is-visible");
  $("#siteShell").setAttribute("aria-hidden", "false");

  const video = $("#introVideo");
  if (video) video.pause();
}

$("#enterButton").addEventListener("click", enterArchive);
$("#skipIntro").addEventListener("click", enterArchive);

const introVideo = $("#introVideo");

if (introVideo) {
  introVideo.muted = false;

  introVideo.play().catch(() => {
    introVideo.muted = true;
    introVideo.play().catch(() => {});
  });
}


// Interactive reading room: the modes are revealed only after the visitor approaches the table.
const gamePanel = $("#gamePanel");
const gameModeGrid = $("#gameModeGrid");
const gameArea = $("#gameArea");
const backToModes = $("#backToModes");

$("#enterReading").addEventListener("click", () => {
  gamePanel.hidden = false;
  $("#enterReading").textContent = "The table is ready";
  $("#enterReading").disabled = true;
  gamePanel.scrollIntoView({ behavior: "smooth", block: "start" });
});
function showModeChoices() {
  gameModeGrid.hidden = false;
  gameArea.innerHTML = "";
  backToModes.hidden = true;
}
backToModes.addEventListener("click", showModeChoices);
$("#memoryMode").addEventListener("click", startMemoryGame);
$("#readingMode").addEventListener("click", startThreeCardReading);

function showGame(title, status) {
  gameModeGrid.hidden = true;
  backToModes.hidden = false;
  gameArea.innerHTML = `<p class="eyebrow">${title}</p><p class="game-status">${status}</p>`;
}

function startMemoryGame() {
  showGame("MEMORY OF THE ARCHIVE", "Find all five matching pairs.");
  const deck = [...characters, ...characters]
    .map((character, index) => ({ character, key: `${character.name}-${index}` }))
    .sort(() => Math.random() - 0.5);
  const grid = document.createElement("div");
  grid.className = "memory-grid";
  let opened = [];
  let matched = 0;
  let locked = false;
  const status = gameArea.querySelector(".game-status");

  deck.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "memory-card";
    button.textContent = "✧";
    button.setAttribute("aria-label", `Hidden card ${index + 1}`);
    button.dataset.name = item.character.name;
    button.addEventListener("click", () => {
      if (locked || button.classList.contains("is-open") || button.classList.contains("is-matched")) return;
      button.classList.add("is-open");
      button.innerHTML = imageOrFallback(item.character.image, item.character.name);
      opened.push(button);
      if (opened.length === 2) {
        if (opened[0].dataset.name === opened[1].dataset.name) {
          opened.forEach(card => { card.classList.add("is-matched"); card.disabled = true; });
          matched++;
          opened = [];
          status.textContent = matched === 5 ? "All five pairs found. The archive remembers you." : `${matched} of 5 pairs found.`;
        } else {
          locked = true;
          status.textContent = "Not a match. Try another pair.";
          const pair = [...opened];
          window.setTimeout(() => {
            pair.forEach(card => {
              card.classList.remove("is-open");
              card.textContent = "✧";
            });
            opened = [];
            locked = false;
            status.textContent = `${matched} of 5 pairs found.`;
          }, 850);
        }
      }
    });
    grid.appendChild(button);
  });
  gameArea.appendChild(grid);
}

function startThreeCardReading() {
  showGame("THREE CARDS READING", "Choose three different cards for Past, Present, and Future.");
  const grid = document.createElement("div");
  grid.className = "reading-select-grid";
  const selected = [];
  const positions = ["Past", "Present", "Future"];
  characters.forEach((character, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "reading-choice";
    button.setAttribute("aria-label", `Select ${character.name}`);
    button.innerHTML = imageOrFallback(character.image, character.alt);
    button.addEventListener("click", () => {
      if (button.classList.contains("is-selected")) {
        button.classList.remove("is-selected");
        selected.splice(selected.indexOf(index), 1);
      } else if (selected.length < 3) {
        button.classList.add("is-selected");
        selected.push(index);
      }
      const status = gameArea.querySelector(".game-status");
      status.textContent = `Selected ${selected.length} of 3 cards.`;
      let reveal = gameArea.querySelector(".reveal-reading");
      if (selected.length === 3 && !reveal) {
        reveal = document.createElement("button");
        reveal.className = "game-action reveal-reading";
        reveal.type = "button";
        reveal.textContent = "Reveal the reading";
        reveal.addEventListener("click", () => {
          const result = document.createElement("div");
          result.className = "reading-result";
          result.innerHTML = `<h3>Your reading</h3>${selected.map((characterIndex, position) => {
            const character = characters[characterIndex];
            const messages = [
              `${character.name} carries a trace of what came before. ${character.story}`,
              `${character.name} appears in your present path. Notice what this character's story asks you to consider.`,
              `${character.name} points toward an unwritten possibility. Let curiosity guide the next step.`
            ];
            return `<h3>${positions[position]}</h3><p><strong>${character.name}:</strong> ${messages[position]}</p>`;
          }).join("")}`;
          gameArea.appendChild(result);
          reveal.remove();
        });
        gameArea.appendChild(reveal);
      } else if (selected.length < 3 && reveal) reveal.remove();
    });
    grid.appendChild(button);
  });
  gameArea.appendChild(grid);
}

renderCharacters();

// Process image preview modal
const imageModal = $("#imageModal");
const imageModalContent = $("#imageModalContent");
const imageModalClose = $("#imageModalClose");

let imageModalLastFocus = null;
let previousBodyOverflow = "";

document.querySelectorAll(".process-link").forEach(link => {
  link.addEventListener("click", event => {
    event.preventDefault();

    const imagePath = link.dataset.image;
    if (!imagePath) return;

    imageModalLastFocus = link;
    previousBodyOverflow = document.body.style.overflow;

    imageModalContent.src = imagePath;
    imageModalContent.alt = link.textContent.replace("→", "").trim();

    imageModal.classList.add("is-open");
    imageModal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";
    imageModalClose.focus();
  });
});

function closeImageModal() {
  if (!imageModal.classList.contains("is-open")) return;

  imageModal.classList.remove("is-open");
  imageModal.setAttribute("aria-hidden", "true");
  imageModalContent.src = "";

  document.body.style.overflow = previousBodyOverflow;

  if (imageModalLastFocus) {
    imageModalLastFocus.focus();
  }
}

imageModalClose.addEventListener("click", closeImageModal);

imageModal.addEventListener("click", event => {
  if (event.target === imageModal) {
    closeImageModal();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && imageModal.classList.contains("is-open")) {
    closeImageModal();
  }
});


