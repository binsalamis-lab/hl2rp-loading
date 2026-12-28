(function () {
    "use strict";
    var byId = function (id) { return document.getElementById(id); };
    var show = function (id, value) { byId(id).textContent = String(value == null ? "" : value); };
    var scene = [byId("sceneA"), byId("sceneB")];
    var backgrounds = [1, 2, 3, 4, 5, 6].map(function (n) { return "backgrounds/scene-" + n + ".jpg"; });
    var current = 0, index = Math.floor(Math.random() * backgrounds.length);
    var motion = !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var activeProfile = "", profileRequest = null, needed = null, total = null, downloading = false;
    var music = byId("music"), toggle = byId("musicToggle"), gameVolume = 1, gain = 0.45, wantsMusic = true;

    function displayScene(el, path) { el.style.backgroundImage = 'url("' + path + '")'; }
    function preload(path, done, failed) {
        var image = new Image();
        image.onload = function () { done(image); };
        image.onerror = failed;
        image.src = path;
    }
    function nextScene() {
        var next = (index + 1) % backgrounds.length;
        preload(backgrounds[next], function () {
            var incoming = scene[1-current], outgoing = scene[current];
            displayScene(incoming, backgrounds[next]);
            incoming.classList.add("incoming");
            incoming.offsetWidth;
            incoming.classList.add("visible");
            window.setTimeout(function () {
                outgoing.classList.remove("visible");
                incoming.classList.remove("incoming");
                outgoing.style.transition = "none";
                outgoing.offsetWidth;
                outgoing.style.transition = "";
                current = 1-current; index = next;
                window.setTimeout(nextScene, 7800);
            }, 1300);
        }, function () { index = next; window.setTimeout(nextScene, 2500); });
    }
    preload(backgrounds[index], function () {
        displayScene(scene[0], backgrounds[index]);
        if (motion) window.setTimeout(nextScene, 7800);
    }, function () { if (motion) window.setTimeout(nextScene, 2500); });

    function parseCount(value) {
        if (value == null || value === "") return null;
        var n = Number(value);
        return isFinite(n) && n >= 0 ? Math.floor(n) : null;
    }
    function updateCounts() {
        var text = "";
        if (downloading && needed !== null && needed > 0 && (total === null || needed <= total)) text = needed + (needed === 1 ? " file remaining" : " files remaining");
        show("counts", text);
    }
    function normalizeSteamID(value) {
        var id = String(value || "");
        return /^765\d{14}$/.test(id) ? id : "";
    }
    function steamAvatarURL(value) {
        if (typeof value !== "string") return "";
        if (value.indexOf("http://") === 0) value = "https://" + value.slice(7);
        var valid = /^https:\/\/(?:[a-z0-9-]+\.)*(?:steamstatic\.com|steampowered\.com|steamcontent\.com)\/[a-zA-Z0-9_/.%?-]+$/.test(value);
        if (!valid && !/^https:\/\/steamcdn-a\.akamaihd\.net\/[a-zA-Z0-9_/.%?-]+$/.test(value)) return "";
        return value;
    }
    function setProfile(id, data) {
        if (id !== activeProfile || !data || typeof data !== "object") return;
        if (data.ok === false || (data.steamid && data.steamid["64"] && String(data.steamid["64"]) !== id)) return;
        var name = typeof data.username === "string" ? data.username.trim().slice(0, 100) : "";
        if (name) { show("playerName", name); show("playerId", ""); }
        var avatarUrl = steamAvatarURL(data.avatar);
        if (avatarUrl) {
            var avatar = byId("avatar");
            avatar.onload = function () { if (activeProfile === id) avatar.hidden = false; };
            avatar.onerror = function () { avatar.hidden = true; };
            avatar.src = avatarUrl;
        }
    }
    function loadProfile(id) {
        if (!id || id === activeProfile) return;
        activeProfile = id;
        show("playerName", "Steam player");
        show("playerId", "Steam ID: " + id);
        byId("avatar").hidden = true;
        byId("avatar").removeAttribute("src");
        if (profileRequest) profileRequest.abort();
        var endpoint = String(window.LOADING_PROFILE_ENDPOINT || "").trim();
        if (!/^https:\/\//.test(endpoint)) return;
        var url = endpoint.replace(/\/+$/, "") + "/" + encodeURIComponent(id);
        var req = profileRequest = new XMLHttpRequest();
        req.open("GET", url, true);
        req.timeout = 6500;
        req.onload = function () {
            if (req.status !== 200 || activeProfile !== id) return;
            try { setProfile(id, JSON.parse(req.responseText)); } catch (e) {}
        };
        req.send(null);
    }
    function updateMusic() {
        toggle.textContent = music.paused || music.muted ? "Music: Off" : "Music: On";
        toggle.setAttribute("aria-pressed", music.paused || music.muted ? "false" : "true");
    }
    function startMusic() {
        if (!wantsMusic || gameVolume <= 0) { updateMusic(); return; }
        music.volume = Math.max(0, Math.min(1, gameVolume * gain));
        music.muted = false;
        try {
            var pending = music.play();
            if (pending && typeof pending.catch === "function") pending.catch(updateMusic);
        } catch (e) { updateMusic(); }
    }
    music.addEventListener("play", updateMusic);
    music.addEventListener("pause", updateMusic);
    music.addEventListener("volumechange", updateMusic);
    music.addEventListener("error", function () { toggle.textContent = "Music unavailable"; toggle.disabled = true; });
    toggle.addEventListener("click", function () {
        if (!music.paused && !music.muted) { wantsMusic = false; music.pause(); }
        else { wantsMusic = true; if (gameVolume <= 0) gameVolume = 1; startMusic(); }
    });
    window.addEventListener("pagehide", function () { music.pause(); });

    window.GameDetails = function (server, url, map, maxPlayers, steamid, gamemode, volume) {
        show("server", server || "Project Synapse");
        show("map", map || "");
        var id = normalizeSteamID(steamid);
        if (id) loadProfile(id);
        if (volume != null && isFinite(Number(volume))) gameVolume = Math.max(0, Math.min(1, Number(volume)));
        if (gameVolume === 0) music.pause();
        else startMusic();
    };
    window.SetFilesNeeded = function (value) { needed = parseCount(value); if (needed !== null && needed > 0) downloading = true; updateCounts(); };
    window.SetFilesTotal = function (value) { total = parseCount(value); updateCounts(); };
    window.DownloadingFile = function (path) {
        var filename = String(path || "").split(/[\\/]/).pop();
        downloading = true;
        show("status", "Downloading content");
        show("fileName", filename || "");
        updateCounts();
    };
    window.SetStatusChanged = function (value) {
        var status = String(value || "Connecting to server...");
        downloading = /download/i.test(status);
        show("status", status);
        if (!downloading) show("fileName", "");
        updateCounts();
    };
}());

