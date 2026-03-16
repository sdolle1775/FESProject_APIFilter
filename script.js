const API_KEY = "bedba5ab";
const DEFAULT_SEARCH = "star";

const searchInput = document.querySelector(".input-wrap input");
const sortSelect = document.getElementById("sort-select");
const resultsContainer = document.getElementById("results");
const messageArea = document.getElementById("message-area");
const resultsCount = document.getElementById("results-count");

let currentMovies = [];
let totalResults = 0;
let searchTimeout;

async function fetchMovies(searchTerm = DEFAULT_SEARCH) {
    clearMessage();

    try {
        const response = await fetch(
            `https://www.omdbapi.com/?s=${encodeURIComponent(searchTerm)}&type=movie&page=1&apikey=${API_KEY}`
        );
        const data = await response.json();

        if (data.Response === "False" || !data.Search) {
            currentMovies = [];
            totalResults = 0;
            renderMovies([]);
            showMessage("No movies found.");
            updateResultsCount(0, 0);
            return;
        }

        totalResults = parseInt(data.totalResults || "0", 10);

        currentMovies = data.Search.map((movie) => ({
            title: movie.Title,
            year: parseInt(movie.Year, 10) || 0,
            poster:
                movie.Poster && movie.Poster !== "N/A"
                    ? movie.Poster
                    : "https://via.placeholder.com/300x445?text=No+Poster",
            imdbID: movie.imdbID
        }));

        applySortAndRender();
    } catch (error) {
        console.error("Error fetching movies:", error);
        currentMovies = [];
        totalResults = 0;
        renderMovies([]);
        showMessage("Something went wrong while loading movies.");
        updateResultsCount(0, 0);
    }
}

function renderMovies(movies) {
    resultsContainer.innerHTML = movies
        .map((movie) => {
            return `
                <div class="movie-card">
                    <img class="movie-poster" src="${movie.poster}" alt="${escapeHtml(movie.title)} poster">
                    <div class="movie-info">
                        <h3>${escapeHtml(movie.title)}</h3>
                        <p>${movie.year}</p>
                    </div>
                </div>
            `;
        })
        .join("");
}

function applySortAndRender() {
    const sortedMovies = [...currentMovies];
    const sortValue = sortSelect ? sortSelect.value : "az";

    if (sortValue === "az") {
        sortedMovies.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortValue === "za") {
        sortedMovies.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortValue === "newest") {
        sortedMovies.sort((a, b) => b.year - a.year);
    } else if (sortValue === "oldest") {
        sortedMovies.sort((a, b) => a.year - b.year);
    }

    renderMovies(sortedMovies);
    updateResultsCount(sortedMovies.length, totalResults);
}

function updateResultsCount(displayed, total) {
    if (resultsCount) {
        resultsCount.textContent = `${displayed} of ${total} movies`;
    }
}

function showMessage(message) {
    if (messageArea) {
        messageArea.textContent = message;
    }
}

function clearMessage() {
    if (messageArea) {
        messageArea.textContent = "";
    }
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

if (searchInput) {
    searchInput.addEventListener("input", () => {
        const value = searchInput.value.trim();

        clearTimeout(searchTimeout);

        searchTimeout = setTimeout(() => {
            fetchMovies(value || DEFAULT_SEARCH);
        }, 400);
    });
}

if (sortSelect) {
    sortSelect.addEventListener("change", () => {
        applySortAndRender();
    });
}

document.addEventListener("DOMContentLoaded", () => {
    if (searchInput) {
        searchInput.value = DEFAULT_SEARCH;
    }

    fetchMovies(DEFAULT_SEARCH);
});