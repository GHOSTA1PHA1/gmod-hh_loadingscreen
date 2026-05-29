(function () {
    "use strict";

    var config = window.HH_LOADING_CONFIG || {};
    var serverNameEl = document.getElementById("serverName");
    var mapNameEl = document.getElementById("mapName");
    var gameModeEl = document.getElementById("gameMode");
    var brandEl = document.querySelector(".connection-card__brand");
    var statusLabelEl = document.getElementById("statusLabel");
    var detailTextEl = document.getElementById("detailText");
    var fileCounterEl = document.getElementById("fileCounter");
    var progressEl = document.querySelector(".progress");
    var progressFillEl = document.getElementById("progressFill");
    var tipTextEl = document.getElementById("tipText");

    var totalFiles = 0;
    var filesNeeded = 0;
    var hasProgress = false;
    var lastFile = "";

    function cleanText(value, fallback) {
        if (typeof value !== "string" || value.length === 0) return fallback;
        return value.replace(/[<>]/g, "").substring(0, 160);
    }

    function getQueryValue(key) {
        var search = window.location.search.substring(1).split("&");
        var i, parts;
        for (i = 0; i < search.length; i += 1) {
            parts = search[i].split("=");
            if (decodeURIComponent(parts[0] || "").toLowerCase() === key.toLowerCase()) {
                return decodeURIComponent((parts[1] || "").replace(/\+/g, " "));
            }
        }
        return "";
    }

    function readableName(value) {
        var clean = cleanText(value, "");
        if (!clean) return "RETRIEVING...";
        return clean.replace(/_/g, " ").toUpperCase();
    }

    function setProgress(percent) {
        var safePercent = Math.max(0, Math.min(100, Number(percent) || 0));
        progressEl.setAttribute("aria-valuenow", String(Math.round(safePercent)));
        progressFillEl.style.width = safePercent + "%";
    }

    function updateFiles() {
        var completed, percent;
        if (totalFiles > 0) {
            hasProgress = true;
            progressEl.classList.remove("progress--waiting");
            completed = Math.max(0, totalFiles - filesNeeded);
            percent = Math.round((completed / totalFiles) * 100);
            setProgress(percent);
            fileCounterEl.textContent = completed + " / " + totalFiles + " FILES";
        }
    }

    function rotateTips() {
        var tips = config.tips || [];
        var current = 0;
        if (!tips.length) return;
        tipTextEl.textContent = tips[0];
        window.setInterval(function () {
            current = (current + 1) % tips.length;
            tipTextEl.style.opacity = "0";
            window.setTimeout(function () {
                tipTextEl.textContent = tips[current];
                tipTextEl.style.opacity = "1";
            }, 300);
        }, 6500);
    }

    serverNameEl.textContent = cleanText(config.serverName, "HALLOWED HILLS");
    gameModeEl.textContent = cleanText(config.defaultMode, "ROLEPLAY");
    brandEl.textContent = cleanText(config.brandLine, "HH // ROLEPLAY NETWORK");
    mapNameEl.textContent = readableName(getQueryValue("map") || getQueryValue("mapname"));
    progressEl.classList.add("progress--waiting");
    rotateTips();

    /* Garry's Mod loading-screen JavaScript callbacks. */
    window.GameDetails = function (servername, serverurl, mapname, maxplayers, steamid, gamemode) {
        serverNameEl.textContent = cleanText(servername, cleanText(config.serverName, "HALLOWED HILLS")).toUpperCase();
        mapNameEl.textContent = readableName(mapname || getQueryValue("map"));
        gameModeEl.textContent = readableName(gamemode || config.defaultMode || "ROLEPLAY");
        statusLabelEl.textContent = "ENTERING HALLOWED HILLS";
    };

    window.SetFilesTotal = function (total) {
        totalFiles = Math.max(0, parseInt(total, 10) || 0);
        filesNeeded = totalFiles;
        updateFiles();
    };

    window.SetFilesNeeded = function (needed) {
        filesNeeded = Math.max(0, parseInt(needed, 10) || 0);
        updateFiles();
        if (totalFiles > 0 && filesNeeded === 0) {
            statusLabelEl.textContent = "FINALIZING CONNECTION";
            detailTextEl.textContent = "All downloadable content has been received.";
            setProgress(100);
        }
    };

    window.DownloadingFile = function (filename) {
        lastFile = cleanText(filename, "Server content");
        statusLabelEl.textContent = "DOWNLOADING SERVER CONTENT";
        detailTextEl.textContent = lastFile;
    };

    window.SetStatusChanged = function (status) {
        var cleanStatus = cleanText(status, "Loading...");
        statusLabelEl.textContent = cleanStatus.toUpperCase();
        if (!lastFile || /lua|starting|sending|client|ready/i.test(cleanStatus)) {
            detailTextEl.textContent = "Stay out of the fog. You are almost in town.";
        }
    };

    /* Browser preview: open index.html?map=rp_evocity_v33x&preview=1 to see activity. */
    if (getQueryValue("preview") === "1") {
        window.GameDetails(config.serverName || "Hallowed Hills", "", getQueryValue("map") || "rp_evocity_v33x", 64, "", config.defaultMode || "roleplay");
        window.SetFilesTotal(18);
        (function demo(step) {
            if (step > 18) {
                window.SetStatusChanged("Starting Lua...");
                return;
            }
            window.DownloadingFile("materials/hallowed_hills/content_" + step + ".vmt");
            window.SetFilesNeeded(18 - step);
            window.setTimeout(function () { demo(step + 1); }, 340);
        }(0));
    }
}());
