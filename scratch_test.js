const db = require('./models');
async function test() {
  try {
    const count = await db.Movie.count();
    console.log("Count of movies:", count);
    
    // Test with $like
    const movie = await db.Movie.findOne({
      where: {
        title: {
          $like: '%Inception%'
        }
      }
    });
    console.log("Movie found with $like:", movie ? movie.title : "null");
    
    // Test with direct match
    const movie2 = await db.Movie.findOne({
      where: {
        title: 'Inception'
      }
    });
    console.log("Movie found with direct match:", movie2 ? movie2.title : "null");
    
    // Test with $iLike
    const movie3 = await db.Movie.findOne({
      where: {
        title: {
          $iLike: '%inception%'
        }
      }
    });
    console.log("Movie found with $iLike:", movie3 ? movie3.title : "null");

    // Test with [Sequelize.Op.like]
    const movie4 = await db.Movie.findOne({
      where: {
        title: {
          $like: 'Inception'
        }
      }
    });
    console.log("Movie found with $like (exact):", movie4 ? movie4.title : "null");

  } catch (err) {
    console.error("Error running test:", err);
  }
}
test();
