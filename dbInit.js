const db = require('./models');

const seedMovies = [
  {
    title: "Inception",
    year: "2010",
    rated: "PG-13",
    released: "16 Jul 2010",
    runtime: "148 min",
    genre: "Action, Sci-Fi, Adventure",
    director: "Christopher Nolan",
    writer: "Christopher Nolan",
    actors: "Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page, Tom Hardy",
    plot: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
    language: "English, Japanese, French",
    country: "United States, United Kingdom",
    awards: "Won 4 Oscars. 158 wins & 220 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg",
    metascore: "74",
    imdbRating: "8.8",
    imdbID: "tt1375666",
    type: "movie",
    isFavorite: true,
    isWatchlist: false
  },
  {
    title: "The Dark Knight",
    year: "2008",
    rated: "PG-13",
    released: "18 Jul 2008",
    runtime: "152 min",
    genre: "Action, Crime, Drama",
    director: "Christopher Nolan",
    writer: "Jonathan Nolan, Christopher Nolan, David S. Goyer",
    actors: "Christian Bale, Heath Ledger, Aaron Eckhart, Maggie Gyllenhaal",
    plot: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    language: "English, Mandarin",
    country: "United States, United Kingdom",
    awards: "Won 2 Oscars. 163 wins & 164 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg",
    metascore: "84",
    imdbRating: "9.0",
    imdbID: "tt0468569",
    type: "movie",
    isFavorite: false,
    isWatchlist: true
  },
  {
    title: "Interstellar",
    year: "2014",
    rated: "PG-13",
    released: "07 Nov 2014",
    runtime: "169 min",
    genre: "Adventure, Drama, Sci-Fi",
    director: "Christopher Nolan",
    writer: "Jonathan Nolan, Christopher Nolan",
    actors: "Matthew McConaughey, Anne Hathaway, Jessica Chastain, Mackenzie Foy",
    plot: "When Earth becomes uninhabitable, a team of explorers travels through a wormhole in space in an attempt to ensure humanity's survival.",
    language: "English",
    country: "United States, United Kingdom, Canada",
    awards: "Won 1 Oscar. 44 wins & 148 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BZjdkOTU3MDktN2IxOS00OGEyLWFkODktY2FiYWJiNDA1OThiXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg",
    metascore: "74",
    imdbRating: "8.7",
    imdbID: "tt0816692",
    type: "movie",
    isFavorite: true,
    isWatchlist: true
  },
  {
    title: "Pulp Fiction",
    year: "1994",
    rated: "R",
    released: "14 Oct 1994",
    runtime: "154 min",
    genre: "Crime, Drama",
    director: "Quentin Tarantino",
    writer: "Quentin Tarantino, Roger Avary",
    actors: "John Travolta, Uma Thurman, Samuel L. Jackson, Bruce Willis",
    plot: "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
    language: "English, Spanish, French",
    country: "United States",
    awards: "Won 1 Oscar. 70 wins & 75 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BYTViYTE3ZGUtNDg1YS00MTg0LWIyNjUtNDYyODYkOWFiODFlXkEyXkFqcGdeQXVyNDk3ODUxNzM@._V1_SX300.jpg",
    metascore: "95",
    imdbRating: "8.9",
    imdbID: "tt0110912",
    type: "movie",
    isFavorite: false,
    isWatchlist: false
  },
  {
    title: "Spirited Away",
    year: "2001",
    rated: "PG",
    released: "20 Jul 2001",
    runtime: "125 min",
    genre: "Animation, Adventure, Family",
    director: "Hayao Miyazaki",
    writer: "Hayao Miyazaki",
    actors: "Daveigh Chase, Suzanne Pleshette, Jason Marsden, Susan Egan",
    plot: "During her family's move to the suburbs, a sullen 10-year-old girl wanders into a world ruled by gods, witches, and spirits, and where humans are changed into beasts.",
    language: "Japanese",
    country: "Japan",
    awards: "Won 1 Oscar. 58 wins & 31 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BMjlmZmI5MDctNDE2YS00YWE0LWE5ZWItZDBhYWQ0NTcxNWRhXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg",
    metascore: "96",
    imdbRating: "8.6",
    imdbID: "tt0245429",
    type: "movie",
    isFavorite: true,
    isWatchlist: false
  },
  {
    title: "The Matrix",
    year: "1999",
    rated: "R",
    released: "31 Mar 1999",
    runtime: "136 min",
    genre: "Action, Sci-Fi",
    director: "Lana Wachowski, Lilly Wachowski",
    writer: "Lana Wachowski, Lilly Wachowski",
    actors: "Keanu Reeves, Laurence Fishburne, Carrie-Anne Moss, Hugo Weaving",
    plot: "When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth--the life he knows is the elaborate deception of an evil cyber-intelligence.",
    language: "English",
    country: "United States, Australia",
    awards: "Won 4 Oscars. 28 wins & 51 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTVkLWI0MTEtMDlkQjRjNzMwNDIwXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg",
    metascore: "73",
    imdbRating: "8.7",
    imdbID: "tt0133093",
    type: "movie",
    isFavorite: false,
    isWatchlist: false
  },
  {
    title: "Spider-Man: Into the Spider-Verse",
    year: "2018",
    rated: "PG",
    released: "14 Dec 2018",
    runtime: "117 min",
    genre: "Animation, Action, Adventure",
    director: "Bob Persichetti, Peter Ramsey, Rodney Rothman",
    writer: "Phil Lord, Rodney Rothman",
    actors: "Shameik Moore, Jake Johnson, Hailee Steinfeld, Mahershala Ali",
    plot: "Teen Miles Morales becomes the Spider-Man of his universe and must join with five spider-powered individuals from other dimensions to stop a threat for all realities.",
    language: "English, Spanish",
    country: "United States",
    awards: "Won 1 Oscar. 86 wins & 60 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BMjMwNDkxMTgzOF5BMl5BanBnXkFtZTgwNTkwNTQ3NjM@._V1_SX300.jpg",
    metascore: "87",
    imdbRating: "8.4",
    imdbID: "tt4633694",
    type: "movie",
    isFavorite: true,
    isWatchlist: false
  },
  {
    title: "Parasite",
    year: "2019",
    rated: "R",
    released: "30 May 2019",
    runtime: "132 min",
    genre: "Drama, Thriller",
    director: "Bong Joon Ho",
    writer: "Bong Joon Ho, Han Jin-won",
    actors: "Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong, Choi Woo-shik",
    plot: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
    language: "Korean, English",
    country: "South Korea",
    awards: "Won 4 Oscars. 312 wins & 272 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BYWZjMjk3ZTItODQ2ZC00NTY5LWE0ZDYtZTI3MjcwN2Q5NTVkXkEyXkFqcGdeQXVyODk4OTc3MTY@._V1_SX300.jpg",
    metascore: "96",
    imdbRating: "8.5",
    imdbID: "tt6751668",
    type: "movie",
    isFavorite: false,
    isWatchlist: false
  },
  {
    title: "Whiplash",
    year: "2014",
    rated: "R",
    released: "10 Oct 2014",
    runtime: "106 min",
    genre: "Drama, Music",
    director: "Damien Chazelle",
    writer: "Damien Chazelle",
    actors: "Miles Teller, J.K. Simmons, Paul Reiser, Melissa Benoist",
    plot: "A promising young drummer enrolls at a cut-throat music conservatory where his dreams of greatness are mentored by an instructor who will stop at nothing to realize a student's potential.",
    language: "English",
    country: "United States",
    awards: "Won 3 Oscars. 97 wins & 144 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BOTA5NDQ1NTE5MV5BMl5BanBnXkFtZTgwMTA0NDc1MjE@._V1_SX300.jpg",
    metascore: "88",
    imdbRating: "8.5",
    imdbID: "tt2575988",
    type: "movie",
    isFavorite: false,
    isWatchlist: true
  },
  {
    title: "WALL-E",
    year: "2008",
    rated: "G",
    released: "27 Jun 2008",
    runtime: "98 min",
    genre: "Animation, Adventure, Family",
    director: "Andrew Stanton",
    writer: "Andrew Stanton, Pete Docter, Jim Reardon",
    actors: "Ben Burtt, Elissa Knight, Jeff Garlin, Fred Willard",
    plot: "In the distant future, a small waste-collecting robot inadvertently embarks on a space journey that will ultimately decide the fate of mankind.",
    language: "English",
    country: "United States",
    awards: "Won 1 Oscar. 92 wins & 95 nominations total",
    poster: "https://m.media-amazon.com/images/M/MV5BMTk3Njg2NzU4OF5BMl5BanBnXkFtZTcwMjc1OTMxMw@@._V1_SX300.jpg",
    metascore: "95",
    imdbRating: "8.4",
    imdbID: "tt0910970",
    type: "movie",
    isFavorite: true,
    isWatchlist: false
  }
];

async function initializeDatabase() {
  try {
    console.log("Synchronizing database...");
    await db.sequelize.sync({ force: false });
    
    // Check if the Movie table is empty
    const count = await db.Movie.count();
    if (count === 0) {
      console.log("Database is empty. Seeding initial popular movies...");
      await db.Movie.bulkCreate(seedMovies);
      console.log("Successfully seeded database with 10 movies!");
    } else {
      console.log(`Database already initialized. Found ${count} movies in local storage.`);
    }
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
}

module.exports = {
  initializeDatabase
};
