let matches = [];

async function loadMatches() {
    try {
        const response = await fetch("./matches.json", {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Kunne ikke hente kampdata");
        }

        matches = await response.json();

        console.log("Antall kamper:", matches.length);
        console.log(matches);

    } catch (error) {
        console.error("Feil ved lasting:", error);
    }
}

document.addEventListener("DOMContentLoaded", loadMatches);
