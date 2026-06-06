// Application State
let currentView = "search";
let allMovies = []; // local cache for the active list
let activeMovie = null; // movie currently open in detail modal

// Document Elements
const views = {
    search: document.getElementById("view-search"),
    watchlist: document.getElementById("view-watchlist"),
    favorites: document.getElementById("view-favorites"),
    "add-movie": document.getElementById("view-add-movie"),
    settings: document.getElementById("view-settings")
};

const navButtons = document.querySelectorAll(".nav-item");
const viewTitle = document.getElementById("view-title");
const apiStatusBadge = document.getElementById("api-status-badge");

// Initialize on Load
document.addEventListener("DOMContentLoaded", () => {
    setupNavigation();
    setupSearch();
    setupAddMovieForm();
    setupSettingsForm();
    
    // Initial data fetch
    fetchViewData("search");
    updateSettingsStatus();
    lucide.createIcons();
});

// View Navigation System
function setupNavigation() {
    navButtons.forEach(button => {
        button.addEventListener("click", () => {
            const targetView = button.getAttribute("data-view");
            
            // Update nav item active classes
            navButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");
            
            // Switch content views
            Object.keys(views).forEach(key => {
                views[key].classList.remove("active");
            });
            views[targetView].classList.add("active");
            
            // Update Title
            currentView = targetView;
            updateHeaderTitle(targetView);
            
            // Fetch view-specific data
            fetchViewData(targetView);
            
            // Refresh lucide icons
            lucide.createIcons();
        });
    });
}

function updateHeaderTitle(view) {
    switch(view) {
        case "search":
            viewTitle.textContent = "Discover Movies";
            break;
        case "watchlist":
            viewTitle.textContent = "My Watchlist";
            break;
        case "favorites":
            viewTitle.textContent = "My Favorites";
            break;
        case "add-movie":
            viewTitle.textContent = "Create Custom Movie";
            break;
        case "settings":
            viewTitle.textContent = "Settings & API Configuration";
            break;
    }
}

// Data Fetching Router
async function fetchViewData(view) {
    if (view === "search") {
        await loadAllMovies();
    } else if (view === "watchlist") {
        await loadFilteredMovies("watchlist", "watchlistGrid");
    } else if (view === "favorites") {
        await loadFilteredMovies("favorites", "favoritesGrid");
    } else if (view === "settings") {
        await updateSettingsStatus();
    }
}

// Load Movies in Discover/Search Tab
async function loadAllMovies() {
    const grid = document.getElementById("moviesGrid");
    const loading = document.getElementById("searchLoading");
    if (loading) loading.style.display = "flex";
    
    try {
        const response = await fetch("/movies");
        const movies = await response.json();
        allMovies = movies;
        renderMoviesGrid(movies, "moviesGrid");
    } catch (error) {
        console.error("Error loading movies:", error);
        showToast("Failed to fetch movies from local database.", "error");
    } finally {
        if (loading) loading.style.display = "none";
    }
}

// Load filtered movies (favorites or watchlist)
async function loadFilteredMovies(filterType, gridId) {
    const grid = document.getElementById(gridId);
    grid.innerHTML = `
        <div class="loading-spinner">
            <div class="spinner"></div>
            <p>Loading your collection...</p>
        </div>
    `;
    
    try {
        const response = await fetch(`/movies?filter=${filterType}`);
        const movies = await response.json();
        renderMoviesGrid(movies, gridId, filterType);
    } catch (error) {
        console.error(`Error loading filtered movies (${filterType}):`, error);
        showToast(`Failed to load ${filterType}.`, "error");
    }
}

// Search & Filter Operations
function setupSearch() {
    const searchInput = document.getElementById("movieSearchInput");
    const searchBtn = document.getElementById("searchBtn");
    const genreFilter = document.getElementById("genreFilter");
    
    const performSearch = async () => {
        const query = searchInput.value.trim();
        const selectedGenre = genreFilter.value;
        const grid = document.getElementById("moviesGrid");

        if (!query && !selectedGenre) {
            // Re-load everything if filters/query are cleared
            loadAllMovies();
            return;
        }

        grid.innerHTML = `
            <div class="loading-spinner" id="searchLoading">
                <div class="spinner"></div>
                <p>Searching movie library...</p>
            </div>
        `;

        try {
            if (query) {
                // Search API (first local database check, then OMDb cache check)
                const response = await fetch(`/movie?name=${encodeURIComponent(query)}`);
                const movie = await response.json();
                
                if (movie.Response === "False" || !movie.title) {
                    grid.innerHTML = `
                        <div class="empty-state">
                            <i data-lucide="compass"></i>
                            <h3>Movie Not Found</h3>
                            <p>${movie.Error || "We couldn't find any matching movie."}</p>
                        </div>
                    `;
                    lucide.createIcons();
                } else {
                    // Check if selected genre filter applies to returned movie
                    if (selectedGenre && !movie.genre.includes(selectedGenre)) {
                        grid.innerHTML = `
                            <div class="empty-state">
                                <i data-lucide="filter"></i>
                                <h3>Filtered Out</h3>
                                <p>"${movie.title}" does not match the selected genre "${selectedGenre}".</p>
                            </div>
                        `;
                        lucide.createIcons();
                    } else {
                        renderMoviesGrid([movie], "moviesGrid");
                    }
                }
            } else if (selectedGenre) {
                // If only genre filter is set, query local DB by genre
                const response = await fetch("/movies");
                const movies = await response.json();
                const filtered = movies.filter(m => m.genre && m.genre.includes(selectedGenre));
                renderMoviesGrid(filtered, "moviesGrid");
            }
        } catch (error) {
            console.error("Search failed:", error);
            showToast("Search operation failed.", "error");
            grid.innerHTML = `
                <div class="empty-state">
                    <i data-lucide="alert-triangle"></i>
                    <h3>Search Error</h3>
                    <p>There was a problem querying the database.</p>
                </div>
            `;
            lucide.createIcons();
        }
    };

    searchBtn.addEventListener("click", performSearch);
    searchInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") performSearch();
    });
    genreFilter.addEventListener("change", performSearch);
}

// Render Movie Cards to a Specific Grid
function renderMoviesGrid(movies, gridId, filterType = "") {
    const grid = document.getElementById(gridId);
    grid.innerHTML = "";
    
    if (!movies || movies.length === 0) {
        let emptyMessage = "No movies found in this section.";
        let iconName = "film";
        
        if (filterType === "watchlist") {
            emptyMessage = "Your watchlist is empty. Add movies from the Discover page!";
            iconName = "bookmark";
        } else if (filterType === "favorites") {
            emptyMessage = "No favorite movies added yet. Click the heart on any card!";
            iconName = "heart";
        }
        
        grid.innerHTML = `
            <div class="empty-state">
                <i data-lucide="${iconName}"></i>
                <h3>Library Empty</h3>
                <p>${emptyMessage}</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    movies.forEach(movie => {
        const card = document.createElement("div");
        card.className = "movie-card";
        
        // Stars/Rating badge
        const ratingBadge = movie.imdbRating && movie.imdbRating !== "N/A"
            ? `<span class="card-badge card-badge-rating"><i data-lucide="star" style="width:12px; height:12px; fill:#fbbf24; stroke:#fbbf24"></i>${movie.imdbRating}</span>`
            : "";
            
        const customBadge = movie.custom 
            ? `<span class="card-badge card-badge-custom">Custom</span>`
            : "";

        card.innerHTML = `
            <div class="movie-poster-wrapper">
                <img src="${movie.poster}" alt="${movie.title}" onerror="this.src='https://images.unsplash.com/photo-1542204113-e93a434de521?w=500&auto=format&fit=crop&q=60'">
                <div class="movie-card-badges">
                    ${ratingBadge}
                    ${customBadge}
                </div>
                <div class="card-actions">
                    <button class="card-action-btn favorite ${movie.isFavorite ? 'active' : ''}" title="Toggle Favorite" onclick="event.stopPropagation(); toggleStatus(${movie.id}, 'favorite', this)">
                        <i data-lucide="heart" style="${movie.isFavorite ? 'fill: currentColor' : ''}"></i>
                    </button>
                    <button class="card-action-btn watchlist ${movie.isWatchlist ? 'active' : ''}" title="Toggle Watchlist" onclick="event.stopPropagation(); toggleStatus(${movie.id}, 'watchlist', this)">
                        <i data-lucide="bookmark" style="${movie.isWatchlist ? 'fill: currentColor' : ''}"></i>
                    </button>
                </div>
            </div>
            <div class="movie-card-details">
                <h3 class="movie-card-title">${movie.title}</h3>
                <div class="movie-card-meta">
                    <span>${movie.year}</span>
                    <span style="font-size: 11px; max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${movie.genre ? movie.genre.split(',')[0] : 'N/A'}</span>
                </div>
            </div>
        `;
        
        // Open details modal on click
        card.addEventListener("click", () => {
            openDetailsModal(movie);
        });
        
        grid.appendChild(card);
    });
    
    lucide.createIcons();
}

// Toggle movie statuses via backend APIs
async function toggleStatus(movieId, statusType, element) {
    try {
        const response = await fetch(`/movies/${movieId}/${statusType}`, {
            method: "POST"
        });
        
        if (!response.ok) throw new Error(`HTTP error ${response.status}`);
        
        const updatedMovie = await response.json();
        
        // Update styling of the button
        const active = updatedMovie[`is${statusType.charAt(0).toUpperCase() + statusType.slice(1)}`];
        
        if (element) {
            if (active) {
                element.classList.add("active");
                const icon = element.querySelector("i");
                if (icon) icon.style.fill = "currentColor";
            } else {
                element.classList.remove("active");
                const icon = element.querySelector("i");
                if (icon) icon.style.fill = "none";
            }
        }
        
        // Toast notifications
        if (statusType === "favorite") {
            showToast(active ? `Added "${updatedMovie.title}" to Favorites.` : `Removed "${updatedMovie.title}" from Favorites.`, "success");
        } else {
            showToast(active ? `Added "${updatedMovie.title}" to Watchlist.` : `Removed "${updatedMovie.title}" from Watchlist.`, "success");
        }
        
        // If we're currently viewing watchlist/favorites tabs, reload immediately
        if (currentView === "watchlist" || currentView === "favorites") {
            fetchViewData(currentView);
        }
        
        // If detailed modal is active, update modal buttons
        if (activeMovie && activeMovie.id === movieId) {
            activeMovie = updatedMovie;
            updateModalButtons(updatedMovie);
        }
        
    } catch (error) {
        console.error(`Toggle ${statusType} failed:`, error);
        showToast(`Could not toggle ${statusType}.`, "error");
    }
}

// Movie Details Modal Implementation
function openDetailsModal(movie) {
    activeMovie = movie;
    
    document.getElementById("modalPoster").src = movie.poster;
    document.getElementById("modalPoster").onerror = function() {
        this.src = "https://images.unsplash.com/photo-1542204113-e93a434de521?w=500&auto=format&fit=crop&q=60";
    };
    
    document.getElementById("modalTitle").textContent = movie.title;
    document.getElementById("modalYear").textContent = movie.year;
    document.getElementById("modalRated").textContent = movie.rated || "N/A";
    document.getElementById("modalRuntime").textContent = movie.runtime || "N/A";
    document.getElementById("modalGenre").textContent = movie.genre || "N/A";
    document.getElementById("modalImdbRating").textContent = movie.imdbRating || "N/A";
    
    const metascore = movie.metascore || "N/A";
    document.getElementById("modalMetascore").textContent = metascore;
    
    const metascoreBadge = document.getElementById("modalMetascoreBadge");
    if (metascore === "N/A" || !metascore) {
        metascoreBadge.style.display = "none";
    } else {
        metascoreBadge.style.display = "flex";
    }
    
    document.getElementById("modalPlot").textContent = movie.plot || "No description provided.";
    document.getElementById("modalDirector").textContent = movie.director || "N/A";
    document.getElementById("modalActors").textContent = movie.actors || "N/A";
    
    // Setup modal action buttons
    updateModalButtons(movie);
    
    // Set up click events for modal actions
    const modalWatchlistBtn = document.getElementById("modalWatchlistBtn");
    const modalFavoriteBtn = document.getElementById("modalFavoriteBtn");
    const modalDeleteBtn = document.getElementById("modalDeleteBtn");
    
    // Clear old listeners by cloning
    const newWatchlistBtn = modalWatchlistBtn.cloneNode(true);
    const newFavoriteBtn = modalFavoriteBtn.cloneNode(true);
    const newDeleteBtn = modalDeleteBtn.cloneNode(true);
    
    modalWatchlistBtn.parentNode.replaceChild(newWatchlistBtn, modalWatchlistBtn);
    modalFavoriteBtn.parentNode.replaceChild(newFavoriteBtn, modalFavoriteBtn);
    modalDeleteBtn.parentNode.replaceChild(newDeleteBtn, modalDeleteBtn);
    
    newWatchlistBtn.addEventListener("click", () => toggleStatus(movie.id, "watchlist"));
    newFavoriteBtn.addEventListener("click", () => toggleStatus(movie.id, "favorite"));
    
    // Show/Hide Delete button based on if it's a Custom entry
    if (movie.custom) {
        newDeleteBtn.classList.remove("hidden");
        newDeleteBtn.addEventListener("click", () => deleteMovie(movie.id));
    } else {
        newDeleteBtn.classList.add("hidden");
    }
    
    // Display Modal
    document.getElementById("movieModal").classList.add("active");
    lucide.createIcons();
}

function updateModalButtons(movie) {
    const watchlistBtn = document.getElementById("modalWatchlistBtn");
    const favoriteBtn = document.getElementById("modalFavoriteBtn");
    
    if (movie.isWatchlist) {
        watchlistBtn.className = "btn btn-outline active-watchlist";
        watchlistBtn.querySelector("span").textContent = "In Watchlist";
        watchlistBtn.querySelector("i").style.fill = "currentColor";
    } else {
        watchlistBtn.className = "btn btn-outline";
        watchlistBtn.querySelector("span").textContent = "Add to Watchlist";
        watchlistBtn.querySelector("i").style.fill = "none";
    }
    
    if (movie.isFavorite) {
        favoriteBtn.className = "btn btn-outline active-favorite";
        favoriteBtn.querySelector("span").textContent = "Favorited";
        favoriteBtn.querySelector("i").style.fill = "currentColor";
    } else {
        favoriteBtn.className = "btn btn-outline";
        favoriteBtn.querySelector("span").textContent = "Add to Favorites";
        favoriteBtn.querySelector("i").style.fill = "none";
    }
    
    lucide.createIcons();
}

function closeModal() {
    document.getElementById("movieModal").classList.remove("active");
    activeMovie = null;
    
    // If details are closed from search view, reload list to update toggle selections
    if (currentView === "search") {
        loadAllMovies();
    }
}

// Delete custom/cached movie
async function deleteMovie(movieId) {
    if (!confirm("Are you sure you want to delete this movie from your database?")) return;
    
    try {
        const response = await fetch(`/movies/${movieId}`, {
            method: "DELETE"
        });
        
        const result = await response.json();
        if (result.success) {
            showToast("Movie deleted successfully.", "success");
            closeModal();
            fetchViewData(currentView); // Refresh list
        } else {
            showToast(result.error || "Failed to delete movie.", "error");
        }
    } catch (error) {
        console.error("Deletion failed:", error);
        showToast("Error deleting movie.", "error");
    }
}

// Add Custom Movie Form Logic
function setupAddMovieForm() {
    const form = document.getElementById("addMovieForm");
    
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        
        const customMovie = {
            title: document.getElementById("formTitle").value.trim(),
            year: document.getElementById("formYear").value.trim(),
            genre: document.getElementById("formGenre").value.trim(),
            director: document.getElementById("formDirector").value.trim(),
            imdbRating: document.getElementById("formRating").value.trim(),
            actors: document.getElementById("formActors").value.trim(),
            poster: document.getElementById("formPoster").value.trim(),
            plot: document.getElementById("formPlot").value.trim()
        };
        
        try {
            const response = await fetch("/movies", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(customMovie)
            });
            
            if (response.ok) {
                showToast(`"${customMovie.title}" successfully added!`, "success");
                form.reset();
                
                // Redirect back to search tab to show it
                const searchTabBtn = document.querySelector(".nav-item[data-view='search']");
                if (searchTabBtn) searchTabBtn.click();
            } else {
                const errorData = await response.json();
                showToast(errorData.error || "Could not save custom movie.", "error");
            }
        } catch (error) {
            console.error("Failed to submit custom movie:", error);
            showToast("Failed to connect to the backend server.", "error");
        }
    });
}

// Settings & API Key Logic
function setupSettingsForm() {
    const keyForm = document.getElementById("apiKeyForm");
    const keyInput = document.getElementById("settingsApiKey");
    const toggleKeyBtn = document.getElementById("toggleApiKeyBtn");
    
    // Toggle API key characters visibility
    toggleKeyBtn.addEventListener("click", () => {
        const type = keyInput.getAttribute("type") === "password" ? "text" : "password";
        keyInput.setAttribute("type", type);
        
        const icon = toggleKeyBtn.querySelector("i");
        if (icon) {
            if (type === "text") {
                icon.setAttribute("data-lucide", "eye-off");
            } else {
                icon.setAttribute("data-lucide", "eye");
            }
            lucide.createIcons();
        }
    });
    
    keyForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const apiKey = keyInput.value.trim();
        
        try {
            const response = await fetch("/settings/apikey", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ apiKey })
            });
            
            const result = await response.json();
            if (result.success) {
                showToast("OMDb API key updated successfully.", "success");
                updateSettingsStatus();
            } else {
                showToast(result.error || "Failed to update API key.", "error");
            }
        } catch (error) {
            console.error("API key update error:", error);
            showToast("Failed to save configuration settings.", "error");
        }
    });
}

async function updateSettingsStatus() {
    try {
        const response = await fetch("/settings/status");
        const status = await response.json();
        
        // Update stats items
        document.getElementById("stat-total").textContent = status.stats.total;
        document.getElementById("stat-favorites").textContent = status.stats.favorites;
        document.getElementById("stat-watchlist").textContent = status.stats.watchlist;
        document.getElementById("stat-custom").textContent = status.stats.custom;
        
        // Update API status badge and inputs
        if (status.hasApiKey) {
            apiStatusBadge.className = "badge badge-success";
            apiStatusBadge.querySelector("span").textContent = "Connected to OMDb API";
            apiStatusBadge.querySelector("i").setAttribute("data-lucide", "globe");
        } else {
            apiStatusBadge.className = "badge badge-warning";
            apiStatusBadge.querySelector("span").textContent = "Offline Database Mode";
            apiStatusBadge.querySelector("i").setAttribute("data-lucide", "key-round");
        }
        
        lucide.createIcons();
    } catch (error) {
        console.error("Error updating settings status:", error);
    }
}

// Toast Notifications System
function showToast(message, type = "info") {
    const toast = document.getElementById("toast");
    const toastMessage = document.getElementById("toastMessage");
    const toastIcon = document.getElementById("toastIcon");
    
    toastMessage.textContent = message;
    toast.className = `toast show toast-${type}`;
    
    // Set appropriate icon
    let iconName = "info";
    if (type === "success") iconName = "check-circle";
    if (type === "error") iconName = "alert-circle";
    
    toastIcon.setAttribute("data-lucide", iconName);
    lucide.createIcons();
    
    // Clear toast after 3 seconds
    setTimeout(() => {
        toast.classList.remove("show");
    }, 3200);
}
