require('dotenv').config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const db = require("./models");
const { initializeDatabase } = require("./dbInit");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// Endpoint: Search / fetch a movie
app.get("/movie", async (req, res) => {
    const movieName = req.query.name;

    if (!movieName) {
        return res.status(400).json({ Response: "False", Error: "Movie name is required." });
    }

    try {
        // 1. Try local search first (fuzzy match, case insensitive)
        const localMovie = await db.Movie.findOne({
            where: {
                title: {
                    $like: `%${movieName}%`
                }
            }
        });

        if (localMovie) {
            console.log(`Found local match for "${movieName}": ${localMovie.title}`);
            return res.json(localMovie);
        }

        // 2. Local match not found, attempt OMDb API call if key is set
        const apiKey = process.env.OMDB_API_KEY;
        if (apiKey && apiKey !== "YOUR_API_KEY" && apiKey.trim() !== "") {
            console.log(`Searching OMDb API for "${movieName}"...`);
            const response = await axios.get(`https://www.omdbapi.com/`, {
                params: {
                    t: movieName,
                    apikey: apiKey
                }
            });

            const data = response.data;

            if (data.Response === "True") {
                // Check if already in database (by imdbID) to prevent duplicate key errors
                let existingMovie = await db.Movie.findOne({
                    where: { imdbID: data.imdbID }
                });

                if (existingMovie) {
                    return res.json(existingMovie);
                }

                // Cache movie locally
                const cachedMovie = await db.Movie.create({
                    title: data.Title,
                    year: data.Year,
                    rated: data.Rated,
                    released: data.Released,
                    runtime: data.Runtime,
                    genre: data.Genre,
                    director: data.Director,
                    writer: data.Writer,
                    actors: data.Actors,
                    plot: data.Plot,
                    language: data.Language,
                    country: data.Country,
                    awards: data.Awards,
                    poster: data.Poster !== "N/A" ? data.Poster : "https://images.unsplash.com/photo-1542204113-e93a434de521?w=500&auto=format&fit=crop&q=60",
                    metascore: data.Metascore,
                    imdbRating: data.imdbRating,
                    imdbID: data.imdbID,
                    type: data.Type,
                    isFavorite: false,
                    isWatchlist: false,
                    custom: false
                });

                console.log(`Successfully cached movie: ${cachedMovie.title}`);
                return res.json(cachedMovie);
            } else {
                return res.json(data); // Return OMDb error response
            }
        }

        // 3. No API key configured and no exact match: perform a broader local fuzzy search
        console.log(`No API key. Broadening local search for "${movieName}"...`);
        const searchResults = await db.Movie.findAll({
            where: {
                title: {
                    $like: `%${movieName}%`
                }
            },
            limit: 5
        });

        if (searchResults && searchResults.length > 0) {
            // Return the first match
            return res.json(searchResults[0]);
        }

        // 4. Truly not found
        return res.json({ Response: "False", Error: "Movie not found! Set an OMDb API key in Settings to search the global database." });

    } catch (error) {
        console.error("Error fetching movie:", error.message);
        return res.status(500).json({ Response: "False", Error: "Internal server error: " + error.message });
    }
});

// Endpoint: Get all local movies (Watchlist, Favorites, Custom, or search results)
app.get("/movies", async (req, res) => {
    const { filter, search } = req.query;
    
    let whereCondition = {};

    if (filter === "watchlist") {
        whereCondition.isWatchlist = true;
    } else if (filter === "favorites") {
        whereCondition.isFavorite = true;
    } else if (filter === "custom") {
        whereCondition.custom = true;
    }

    if (search) {
        whereCondition.title = {
            $like: `%${search}%`
        };
    }

    try {
        const movies = await db.Movie.findAll({
            where: whereCondition,
            order: [['id', 'DESC']]
        });
        res.json(movies);
    } catch (error) {
        console.error("Error retrieving movies:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint: Add a new custom movie
app.post("/movies", async (req, res) => {
    const { title, year, genre, director, actors, plot, poster, imdbRating } = req.body;

    if (!title) {
        return res.status(400).json({ error: "Movie title is required." });
    }

    try {
        const customMovie = await db.Movie.create({
            title,
            year: year || "N/A",
            genre: genre || "N/A",
            director: director || "N/A",
            actors: actors || "N/A",
            plot: plot || "No plot summary available.",
            poster: poster || "https://images.unsplash.com/photo-1542204113-e93a434de521?w=500&auto=format&fit=crop&q=60",
            imdbRating: imdbRating || "N/A",
            imdbID: "custom_" + Date.now(),
            type: "movie",
            custom: true,
            isFavorite: false,
            isWatchlist: false
        });
        res.status(201).json(customMovie);
    } catch (error) {
        console.error("Error adding custom movie:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint: Toggle Favorite status
app.post("/movies/:id/favorite", async (req, res) => {
    try {
        const movie = await db.Movie.findByPk(req.params.id);
        if (!movie) {
            return res.status(404).json({ error: "Movie not found" });
        }
        movie.isFavorite = !movie.isFavorite;
        await movie.save();
        res.json(movie);
    } catch (error) {
        console.error("Error toggling favorite:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint: Toggle Watchlist status
app.post("/movies/:id/watchlist", async (req, res) => {
    try {
        const movie = await db.Movie.findByPk(req.params.id);
        if (!movie) {
            return res.status(404).json({ error: "Movie not found" });
        }
        movie.isWatchlist = !movie.isWatchlist;
        await movie.save();
        res.json(movie);
    } catch (error) {
        console.error("Error toggling watchlist:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint: Delete a movie
app.delete("/movies/:id", async (req, res) => {
    try {
        const movie = await db.Movie.findByPk(req.params.id);
        if (!movie) {
            return res.status(404).json({ error: "Movie not found" });
        }
        await movie.destroy();
        res.json({ success: true, message: "Movie deleted successfully" });
    } catch (error) {
        console.error("Error deleting movie:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Endpoint: Save API Key to .env file
app.post("/settings/apikey", (req, res) => {
    const { apiKey } = req.body;
    
    if (apiKey === undefined) {
        return res.status(400).json({ error: "apiKey parameter is required" });
    }

    try {
        const envPath = path.join(__dirname, ".env");
        let envContent = "";
        
        if (fs.existsSync(envPath)) {
            envContent = fs.readFileSync(envPath, "utf-8");
        }

        // Replace or append OMDB_API_KEY
        if (envContent.includes("OMDB_API_KEY=")) {
            envContent = envContent.replace(/OMDB_API_KEY=.*/, `OMDB_API_KEY=${apiKey}`);
        } else {
            envContent += `\nOMDB_API_KEY=${apiKey}\n`;
        }

        fs.writeFileSync(envPath, envContent.trim(), "utf-8");
        process.env.OMDB_API_KEY = apiKey; // update in-memory variable

        res.json({ success: true, message: "API key updated successfully." });
    } catch (error) {
        console.error("Error saving API key:", error.message);
        res.status(500).json({ error: "Failed to write .env file: " + error.message });
    }
});

// Endpoint: Get application settings and db statistics
app.get("/settings/status", async (req, res) => {
    try {
        const total = await db.Movie.count();
        const favorites = await db.Movie.count({ where: { isFavorite: true } });
        const watchlist = await db.Movie.count({ where: { isWatchlist: true } });
        const custom = await db.Movie.count({ where: { custom: true } });
        
        const apiKey = process.env.OMDB_API_KEY;
        const hasApiKey = (apiKey && apiKey !== "YOUR_API_KEY" && apiKey.trim() !== "");

        res.json({
            stats: {
                total,
                favorites,
                watchlist,
                custom
            },
            hasApiKey
        });
    } catch (error) {
        console.error("Error fetching status:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// Start Server and Database Sync
async function startServer() {
    try {
        await initializeDatabase();
        app.listen(PORT, () => {
            console.log(`===================================================`);
            console.log(`🎬 Movie Search Engine Running at http://localhost:${PORT}`);
            console.log(`===================================================`);
        });
    } catch (error) {
        console.error("Failed to start server due to database error:", error);
        process.exit(1);
    }
}

startServer();