const favoriteKey = "fast-tools-favorites";
const sortPreferenceKey = "fast-tools-favorites-first";


const cardsContainer = document.querySelector("#tools .row");
const cardColumns = Array.from(cardsContainer.children);

let favorites = [];



const sortFavoritesButton = document.querySelector("#sort-favorites");
let favoritesFirst = localStorage.getItem(sortPreferenceKey) !== "false";

sortFavoritesButton.classList.toggle("active", favoritesFirst);
sortFavoritesButton.setAttribute("aria-pressed", favoritesFirst);
sortFavoritesButton.innerHTML = favoritesFirst ? '<i class="bi bi-star-fill"></i> Favorites first' : '<i class="bi bi-star"></i> Favorites first';



try {
    const savedFavorites = JSON.parse(localStorage.getItem(favoriteKey));

    if (Array.isArray(savedFavorites)) {
        favorites = savedFavorites;
    }
} catch (error) {
    favorites = [];
}

const originalOrder = new Map();

cardColumns.forEach((column, index) => {
    const card = column.querySelector(".tool-card");

    if (card) {
        originalOrder.set(card.dataset.tool, index);
    }
});

function updateFavorites(animate = false) {
    const positions = new Map();

    if (animate) {
        cardColumns.forEach(column => {
            positions.set(column, column.getBoundingClientRect());
        });
    }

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

    cardColumns.forEach(column => {
        cardsContainer.appendChild(column);
    });

    if (animate) {
        cardColumns.forEach(column => {
            const oldPosition = positions.get(column);
            const newPosition = column.getBoundingClientRect();

            const deltaX = oldPosition.left - newPosition.left;
            const deltaY = oldPosition.top - newPosition.top;

            column.animate([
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

        localStorage.setItem(favoriteKey, JSON.stringify(favorites));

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

    localStorage.setItem(sortPreferenceKey, favoritesFirst);

    updateFavorites(true);
});

