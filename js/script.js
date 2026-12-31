const nonCrashModal = document.querySelector(".noncrash-modal");
const nonCrashTitle = document.querySelector(".noncrash-title");
const nonCrashDescription = document.querySelector(".noncrash-description");
const nonCrashDetails = document.querySelector(".noncrash-details");
const nonCrashRecommendation = document.querySelector(".noncrash-recommendation");
const nonCrashClose = document.querySelector(".noncrash-close");

function showNonCrashModal(title, description, details = "", recommendation = "") {
    nonCrashTitle.textContent = title;
    nonCrashDescription.textContent = description;
    nonCrashDetails.textContent = details;
    nonCrashRecommendation.textContent = recommendation;

    nonCrashModal.showModal();
}

nonCrashClose.addEventListener("click", () => {
    nonCrashModal.close();
});

// Netlify deployment check
const isTemporaryDeployment = window.location.hostname.endsWith(".netlify.app");

if (isTemporaryDeployment && !nonCrashModal.open) {
    showNonCrashModal(
        "Temporary deployment",
        "This version of Fast-Tools is temporarily hosted on Netlify.",
        "The official GitHub Pages deployment remains unchanged while the previous Terra submission is under review.",
        "This temporary environment allows development and testing without affecting the previously submitted version."
    );
}

const favoriteKey = "fast-tools-favorites";
const sortPreferenceKey = "fast-tools-favorites-first";

function readPreference(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function savePreference(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        // Keep the current state usable when storage is unavailable.
    }
}

const cardsContainer = document.querySelector("#tools .row");
const cardColumns = Array.from(cardsContainer.children);

let favorites = [];

const sortFavoritesButton = document.querySelector("#sort-favorites");
let favoritesFirst = readPreference(sortPreferenceKey) !== "false";

sortFavoritesButton.classList.toggle("active", favoritesFirst);
sortFavoritesButton.setAttribute("aria-pressed", favoritesFirst);
sortFavoritesButton.innerHTML = favoritesFirst ? '<i class="bi bi-star-fill"></i> Favorites first' : '<i class="bi bi-star"></i> Favorites first';

try {
    const savedFavorites = JSON.parse(readPreference(favoriteKey));

    if (Array.isArray(savedFavorites)) {
        favorites = savedFavorites;
    }
} catch (error) {
    favorites = [];
}

const originalOrder = new Map();
const cardAnimations = new Map();

cardColumns.forEach((column, index) => {
    const card = column.querySelector(".tool-card");

    if (card) {
        originalOrder.set(card.dataset.tool, index);
    }
});

function updateFavorites(animate = false) {
    animate = animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const positions = new Map();

    if (animate) {
        cardColumns.forEach(column => {
            positions.set(column, column.getBoundingClientRect());
        });
    }

    cardColumns.forEach(column => {
        const animation = cardAnimations.get(column);
        if (animation) {
            animation.cancel();
            cardAnimations.delete(column);
        }
    });

    cardColumns.sort((a, b) => {
        const toolA = a.querySelector(".tool-card").dataset.tool;
        const toolB = b.querySelector(".tool-card").dataset.tool;

        const favoriteA = favoritesFirst && favorites.includes(toolA);
        const favoriteB = favoritesFirst && favorites.includes(toolB);

        if (favoriteA && !favoriteB) {
            return -1;
        }

        if (!favoriteA && favoriteB) {
            return 1;
        }

        return originalOrder.get(toolA) - originalOrder.get(toolB);
    });

    const focusedElement = cardsContainer.contains(document.activeElement)
        ? document.activeElement
        : null;

    cardColumns.forEach(column => {
        cardsContainer.appendChild(column);
    });

    if (focusedElement && document.activeElement !== focusedElement) {
        focusedElement.focus({ preventScroll: true });
    }

    if (animate) {
        cardColumns.forEach(column => {
            const oldPosition = positions.get(column);
            const newPosition = column.getBoundingClientRect();

            const deltaX = oldPosition.left - newPosition.left;
            const deltaY = oldPosition.top - newPosition.top;

            const animation = column.animate([
                {
                    transform: `translate(${deltaX}px, ${deltaY}px)`
                },
                {
                    transform: "translate(0, 0)"
                }
            ], {
                duration: 450,
                easing: "cubic-bezier(0.2, 0.8, 0.2, 1)"
            });

            cardAnimations.set(column, animation);
            animation.onfinish = () => {
                if (cardAnimations.get(column) === animation) {
                    cardAnimations.delete(column);
                }
            };
        });
    }
}

function updateFavoriteButton(button, isFavorite) {
    const toolName = button.closest(".tool-card")
        .querySelector("h3").textContent.trim();

    button.classList.toggle("active", isFavorite);

    button.setAttribute("aria-pressed", isFavorite);
    button.setAttribute(
        "aria-label",
        `${isFavorite ? "Remove" : "Add"} ${toolName} ${isFavorite ? "from" : "to"} favorites`
    );

    const icon = button.querySelector("i");

    icon.classList.toggle("bi-star-fill", isFavorite);
    icon.classList.toggle("bi-star", !isFavorite);
}

document.querySelectorAll(".favorite-btn").forEach(button => {
    const card = button.closest(".tool-card");
    const toolId = card.dataset.tool;

    updateFavoriteButton(button, favorites.includes(toolId));

    button.addEventListener("click", () => {
        if (favorites.includes(toolId)) {
            favorites = favorites.filter(favorite => favorite !== toolId);
        } else {
            favorites.push(toolId);
        }

        savePreference(favoriteKey, JSON.stringify(favorites));

        updateFavoriteButton(button, favorites.includes(toolId));
        if (favoritesFirst) {
            updateFavorites(true);
        }
    });
});

updateFavorites();

sortFavoritesButton.addEventListener("click", () => {
    favoritesFirst = !favoritesFirst;

    sortFavoritesButton.classList.toggle("active", favoritesFirst);
    sortFavoritesButton.setAttribute("aria-pressed", favoritesFirst);

    sortFavoritesButton.innerHTML = favoritesFirst ? '<i class="bi bi-star-fill"></i> Favorites first' : '<i class="bi bi-star"></i> Favorites first';

    savePreference(sortPreferenceKey, favoritesFirst);

    updateFavorites(true);
});

// Apply festive theme during the holiday season (December 1st to December 27th)
// this is modular for other tools.

const now = new Date();

if (now.getMonth() === 11 && now.getDate() <= 27) {
    document.querySelector('link[href="css/style.css"]').href = 'css/festive/jolly.css';
    document.querySelector('.christmas-hat').hidden = false;
}
