const analyticsId = "G-EX37MFXKWX";

let analyticsStarted = false;

function startAnalytics() {
    if (analyticsStarted) return;

    analyticsStarted = true;

    window["ga-disable-" + analyticsId] = false;
    window.dataLayer = window.dataLayer || [];

    window.gtag = function () {
        window.dataLayer.push(arguments);
    };

    gtag("js", new Date());
    gtag("config", analyticsId, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false
    });

    const script = document.createElement("script");

    script.async = true;
    script.src =
        "https://www.googletagmanager.com/gtag/js?id=" + analyticsId;

    document.head.appendChild(script);
}

function setAnalyticsConsent(accepted) {
    localStorage.setItem(
        "analyticsConsent",
        accepted ? "accepted" : "declined"
    );

    document.getElementById("cookieBanner").hidden = true;

    if (accepted) {
        startAnalytics();
    } else {
        window["ga-disable-" + analyticsId] = true;

        document.cookie.split(";").forEach(cookie => {
            const name = cookie.split("=")[0].trim();

            if (name === "_ga" || name.startsWith("_ga_")) {
                ["", "; domain=" + location.hostname].forEach(domain => {
                    document.cookie =
                        name + "=; Max-Age=0; path=/" + domain;
                });
            }
        });
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const consent = localStorage.getItem("analyticsConsent");

    if (consent === "accepted") {
        startAnalytics();
    } else if (consent !== "declined") {
        document.getElementById("cookieBanner").hidden = false;
    }
});
