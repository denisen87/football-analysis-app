let historicalStatistics = [];

async function loadStatistics() {
    if (historicalStatistics.length > 0) {
        return;
    }

    const response = await fetch("./statistics.json", {
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error("Kunne ikke hente statistikk");
    }

    historicalStatistics = await response.json();

    console.log("Historiske kamper:",
        historicalStatistics.length);
}

async function searchTeamStatistics() {
    const table = document.getElementById("statisticsTable");
    const count = document.getElementById("statisticsCount");

    const team = document.getElementById("teamSearch")
        .value.trim().toLowerCase();

    if (!team) {
        count.textContent = "Skriv inn et lagnavn.";
        table.innerHTML = "";
        return;
    }

    count.textContent = "Henter statistikk...";

    try {
        await loadStatistics();

        const filtered = historicalStatistics.filter(match =>
            String(match.homeTeam ?? "").toLowerCase().includes(team) ||
            String(match.awayTeam ?? "").toLowerCase().includes(team)
        );

        renderStatistics(filtered);

    } catch (error) {
        count.textContent = "Kunne ikke laste statistikken.";
        console.error(error);
    }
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
            match.league,
            match.homeTeam,
            match.awayTeam,
            formatStatPair(match.fthg, match.ftag),
            formatStatPair(match.homeXg, match.awayXg),
            formatStatPair(match.homeShots, match.awayShots),
            formatStatPair(match.homeShotsTarget, match.awayShotsTarget),
            formatStatPair(match.homeCorners, match.awayCorners),
            formatStatPair(match.homePossession, match.awayPossession),
            formatStatPair(match.homeYellow, match.awayYellow),
            formatStatPair(match.homeRed, match.awayRed),
            formatStatPair(match.homeFouls, match.awayFouls)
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

function formatStatPair(home, away) {
    return formatStatValue(home) + " - " + formatStatValue(away);
}

function formatStatValue(value) {
    if (value == null || value === "" ||
        !Number.isFinite(Number(value)) || Number(value) < 0) {
        return "-";
    }

    return value;
}

function showStatisticsView() {
    document.getElementById("matchesSection").hidden = true;
    document.getElementById("statisticsSection").hidden = false;
}

function showMatchesView() {
    document.getElementById("matchesSection").hidden = false;
    document.getElementById("statisticsSection").hidden = true;
}

document.getElementById("statisticsBtn")
    .addEventListener("click", showStatisticsView);

document.getElementById("upcomingBtn")
    .addEventListener("click", showMatchesView);

document.getElementById("historyBtn")
    .addEventListener("click", showMatchesView);

document.getElementById("allBtn")
    .addEventListener("click", showMatchesView);
