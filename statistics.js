let historicalStatistics = [];
let openFootballIndex = [];
let loadedPath = "";

const leagueNames = {
    "at.1": "Østerrike Bundesliga",
    "at.2": "Østerrike 2. Liga",
    "be.1": "Belgisk Pro League",
    "de.1": "Bundesliga",
    "de.2": "2. Bundesliga",
    "en.1": "Premier League",
    "en.2": "Championship",
    "en.3": "League One",
    "en.4": "League Two",
    "es.1": "La Liga",
    "es.2": "Segunda Division",
    "fr.1": "Ligue 1",
    "fr.2": "Ligue 2",
    "gr.1": "Gresk Super League",
    "it.1": "Serie A",
    "it.2": "Serie B",
    "nl.1": "Eredivisie",
    "pt.1": "Primeira Liga",
    "sco.1": "Scottish Premiership",
    "tr.1": "Süper Lig"
};

function getLeagueCode(file) {
    return file.replace("-full.json", "")
        .replace(".json", "");
}

async function loadStatisticsIndex() {

    if (openFootballIndex.length > 0) {
        return;
    }

    const response = await fetch("./openfootball/index.json", {
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error("Kunne ikke hente ligaoversikten");
    }

    openFootballIndex = await response.json();

    const seasons = [...new Set(
        openFootballIndex.map(entry => entry.season)
    )].sort().reverse();

    const select = document.getElementById("seasonSelect");

    select.innerHTML = "";

    seasons.forEach(season => {
        select.add(new Option(season, season));
    });

    updateLeagueSelect();
}

function updateLeagueSelect() {

    const season = document.getElementById("seasonSelect").value;
    const select = document.getElementById("leagueSelect");

    select.innerHTML = "";

    const leagues = new Map();

    openFootballIndex
        .filter(entry => entry.season === season)
        .forEach(entry => {

            const code = getLeagueCode(entry.file);

            if (!leagues.has(code) ||
                entry.file.includes("-full")) {

                leagues.set(code, entry);
            }
        });

    leagues.forEach((entry, code) => {

        const name = leagueNames[code] ?? code;

        select.add(new Option(name, entry.path));
    });

    document.getElementById("statisticsTable").innerHTML = "";
    document.getElementById("statisticsCount").textContent =
        "Velg liga og søk etter lag.";
}

async function loadStatistics() {

    const path = document.getElementById("leagueSelect").value;

    if (!path) {
        throw new Error("Ingen liga valgt");
    }

    if (loadedPath === path) {
        return;
    }

    const response = await fetch("./" + path, {
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error("Kunne ikke hente kampdata");
    }

    historicalStatistics = await response.json();

    loadedPath = path;
}

function getFinalScore(match) {

    const score = Array.isArray(match.score)
        ? match.score
        : match.score?.ft;

    if (!Array.isArray(score) ||
        score.length !== 2 ||
        !score.every(value =>
            Number.isInteger(value) && value >= 0)) {

        return null;
    }

    return score;
}

async function searchTeamStatistics() {

    const count = document.getElementById("statisticsCount");

    const team = document.getElementById("teamSearch")
        .value.trim().toLowerCase();

    count.textContent = "Henter statistikk...";

    try {

        await loadStatistics();

        const filtered = historicalStatistics.filter(match =>

            getFinalScore(match) !== null &&

            (
                String(match.team1 ?? "")
                    .toLowerCase().includes(team) ||

                String(match.team2 ?? "")
                    .toLowerCase().includes(team)
            )
        );

        filtered.sort((a, b) =>
            String(b.date).localeCompare(String(a.date))
        );

        renderStatistics(filtered);

    } catch (error) {

        count.textContent = "Kunne ikke laste statistikken.";

        console.error(error);
    }
}

function formatScore(score) {

    if (!Array.isArray(score) ||
        score.length !== 2 ||
        score.some(value => value == null)) {

        return "-";
    }

    return score.join(" - ");
}

function formatGoals(goals) {

    if (!Array.isArray(goals) || goals.length === 0) {
        return "-";
    }

    return goals.map(goal =>
        (goal.name ?? "") + " (" + (goal.minute ?? "?") + "')"
    ).join(", ");
}

function formatLineup(lineup, teamIndex) {

    const players = lineup?.[teamIndex]?.starter;

    if (!Array.isArray(players)) {
        return "-";
    }

    return players.map(player =>
        player.name ?? ""
    ).join(", ");
}

function renderStatistics(data) {

    const table = document.getElementById("statisticsTable");

    table.innerHTML = "";

    document.getElementById("statisticsCount").textContent =
        "Antall kamper: " + data.length;

    const fragment = document.createDocumentFragment();

    data.forEach(match => {

        const row = document.createElement("tr");

        const values = [
            match.date,
            match.team1,
            match.team2,
            formatScore(getFinalScore(match)),
            formatScore(match.score?.ht),
            match.ground,
            match.attendance,
            formatGoals(match.goals1),
            formatGoals(match.goals2),
            formatLineup(match.lineup, 0),
            formatLineup(match.lineup, 1)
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

async function showStatisticsView() {

    document.getElementById("matchesSection").hidden = true;
    document.getElementById("statisticsSection").hidden = false;

    try {

        await loadStatisticsIndex();

    } catch (error) {

        document.getElementById("statisticsCount").textContent =
            "Kunne ikke hente ligaoversikten.";

        console.error(error);
    }
}

function showMatchesView() {

    document.getElementById("matchesSection").hidden = false;
    document.getElementById("statisticsSection").hidden = true;
}

document.getElementById("seasonSelect")
    .addEventListener("change", updateLeagueSelect);

document.getElementById("leagueSelect")
    .addEventListener("change", searchTeamStatistics);

document.getElementById("statisticsBtn")
    .addEventListener("click", showStatisticsView);

document.getElementById("upcomingBtn")
    .addEventListener("click", showMatchesView);

document.getElementById("historyBtn")
    .addEventListener("click", showMatchesView);

document.getElementById("allBtn")
    .addEventListener("click", showMatchesView);
