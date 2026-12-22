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

        renderMatches(matches);

    } catch (error) {
        console.error("Feil ved lasting:", error);
    }
}

function renderMatches(data) {

    const table = document.getElementById("matchTable");

    table.innerHTML = "";

    const fragment = document.createDocumentFragment();

    data.forEach(match => {

        const row = document.createElement("tr");

        const values = [
            match.matchDate,
            match.league,
            match.homeTeam,
            match.awayTeam,
            formatProbability(match.homeProbability),
            formatProbability(match.drawProbability),
            formatProbability(match.awayProbability),
            formatNumber(match.homeOdds),
            formatNumber(match.drawOdds),
            formatNumber(match.awayOdds),
            formatNumber(match.homeValue),
            formatNumber(match.drawValue),
            formatNumber(match.awayValue),
            match.betType,
            formatNumber(match.value)
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "-";
            row.appendChild(cell);
        });

        fragment.appendChild(row);
    });

    table.appendChild(fragment);
}

function formatProbability(value) {
    return Number.isFinite(value)
        ? (value * 100).toFixed(1) + "%"
        : "-";
}

function formatNumber(value) {
    return Number.isFinite(value)
        ? value.toFixed(2)
        : "-";
}

document.addEventListener("DOMContentLoaded", loadMatches);
