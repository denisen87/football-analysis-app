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

        showUpcomingMatches();

    } catch (error) {
        console.error("Feil ved lasting:", error);
    }
}

function renderMatches(data) {
        document.getElementById("matchCount").textContent =
        "Antall kamper: " + data.length;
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
            formatNumber(match.value),
            match.result ?? "-"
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
function getToday() {
    const now = new Date();

    return now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");
}

function hasFullDate(match) {
    return /^\d{4}-\d{2}-\d{2}$/.test(match.matchDate);
}

function showUpcomingMatches() {

    const today = getToday();

    const upcoming = matches
        .filter(match =>
            hasFullDate(match) &&
            match.matchDate >= today
        )
        .sort((a, b) =>
            a.matchDate.localeCompare(b.matchDate)
        );

    renderMatches(upcoming);
}

function showHistoricalMatches() {

    const today = getToday();

    const historical = matches
        .filter(match =>
            hasFullDate(match) &&
            match.matchDate < today
        )
        .sort((a, b) =>
            b.matchDate.localeCompare(a.matchDate)
        );

    renderMatches(historical);
}

function showAllMatches() {
    renderMatches(matches);
}

document.getElementById("upcomingBtn")
    .addEventListener("click", showUpcomingMatches);

document.getElementById("historyBtn")
    .addEventListener("click", showHistoricalMatches);

document.getElementById("allBtn")
    .addEventListener("click", showAllMatches);

document.addEventListener("DOMContentLoaded", loadMatches);
