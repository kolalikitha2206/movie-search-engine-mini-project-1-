module.exports = (sequelize, DataTypes) => {
  const Movie = sequelize.define('Movie', {
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    year: {
      type: DataTypes.STRING,
      allowNull: true
    },
    rated: {
      type: DataTypes.STRING,
      allowNull: true
    },
    released: {
      type: DataTypes.STRING,
      allowNull: true
    },
    runtime: {
      type: DataTypes.STRING,
      allowNull: true
    },
    genre: {
      type: DataTypes.STRING,
      allowNull: true
    },
    director: {
      type: DataTypes.STRING,
      allowNull: true
    },
    writer: {
      type: DataTypes.STRING,
      allowNull: true
    },
    actors: {
      type: DataTypes.STRING,
      allowNull: true
    },
    plot: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    language: {
      type: DataTypes.STRING,
      allowNull: true
    },
    country: {
      type: DataTypes.STRING,
      allowNull: true
    },
    awards: {
      type: DataTypes.STRING,
      allowNull: true
    },
    poster: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    metascore: {
      type: DataTypes.STRING,
      allowNull: true
    },
    imdbRating: {
      type: DataTypes.STRING,
      allowNull: true
    },
    imdbID: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true
    },
    type: {
      type: DataTypes.STRING,
      allowNull: true
    },
    isFavorite: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    isWatchlist: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    custom: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  });

  return Movie;
};
