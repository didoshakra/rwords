// video/youtube-main.js
(() => {
  if (window.__rwordsVideoMainLoaded) return;
  window.__rwordsVideoMainLoaded = true;

  const PREFIX = "rwords-video";

  function getTracks() {
    const player = document.querySelector("#movie_player");
    const response = player?.getPlayerResponse?.();

    return response?.captions
      ?.playerCaptionsTracklistRenderer
      ?.captionTracks || [];
  }

  function getVideoId() {
    return new URL(location.href).searchParams.get("v");
  }

  function getTimedTextUrl(videoId, languageCode) {
    const resources = performance.getEntriesByType("resource");

    return resources
      .map(item => item.name)
      .filter(url => {
        try {
          const parsed = new URL(url);
          return parsed.pathname.includes("/api/timedtext") &&
            parsed.searchParams.get("v") === videoId &&
            parsed.searchParams.get("lang") === languageCode &&
            parsed.searchParams.has("pot");
        } catch {
          return false;
        }
      })
      .pop() || null;
  }

  async function loadTrack(track, videoId) {
    const candidates = [];

    if (track.baseUrl) {
      const url = new URL(track.baseUrl);
      url.searchParams.set("fmt", "json3");
      candidates.push(url.href);
    }

    const playerUrl = getTimedTextUrl(videoId, track.languageCode);
    if (playerUrl && !candidates.includes(playerUrl)) {
      candidates.unshift(playerUrl);
    }

    for (const url of candidates) {
      try {
        const response = await fetch(url, {
          credentials: "include"
        });

        if (!response.ok) continue;

        const data = await response.json();

        const rows = (data.events || [])
          .filter(event => event.segs?.length)
          .map(event => ({
            start: (event.tStartMs || 0) / 1000,
            duration: (event.dDurationMs || 0) / 1000,
            text: event.segs
              .map(segment => segment.utf8 || "")
              .join("")
              .replace(/\s+/g, " ")
              .trim()
          }))
          .filter(event => event.text);

        if (rows.length) return rows;
      } catch {
        // Пробуємо наступну адресу.
      }
    }

    return [];
  }

  window.addEventListener("message", async event => {
    if (event.source !== window) return;
    if (event.data?.type !== `${PREFIX}:load`) return;

    const requestId = event.data.requestId;

    try {
      const videoId = getVideoId();
      const tracks = getTracks();

      if (!videoId || !tracks.length) {
        throw new Error("YouTube не знайшов доступних субтитрів.");
      }

      // Спочатку вибираємо англійську доріжку.
      const track =
        tracks.find(item =>
          item.languageCode === "en" && item.kind !== "asr"
        ) ||
        tracks.find(item => item.languageCode === "en") ||
        tracks[0];

      const rows = await loadTrack(track, videoId);

      if (!rows.length) {
        throw new Error(
          "YouTube не віддав повний трек субтитрів. Спробуй ще раз."
        );
      }

      window.postMessage({
        type: `${PREFIX}:result`,
        requestId,
        language: track.languageCode,
        trackName: track.name?.simpleText || track.languageCode,
        rows
      }, "*");
    } catch (error) {
      window.postMessage({
        type: `${PREFIX}:error`,
        requestId,
        message: error.message || "Не вдалося завантажити субтитри."
      }, "*");
    }
  });
})();