function searchMovie() {
    let movie = document.getElementById("movieInput").value;

    fetch(`/movie?name=${movie}`)
        .then(res => res.json())
        .then(data => {

            if (data.Response === "False") {
                document.getElementById("result").innerHTML = "Movie not found!";
                return;
            }
app.use(express.static("public"));
            document.getElementById("result").innerHTML = `
                <h2>${data.Title}</h2>
                <img src="${data.Poster}" width="200">
                <p>${data.Plot}</p>
                <p><b>Year:</b> ${data.Year}</p>
            `;
        });
}