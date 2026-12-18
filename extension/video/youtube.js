// video/youtube.js
;(() => {
  if (window.__rwordsVideoLoaded) return
  window.__rwordsVideoLoaded = true

  const ICON = chrome.runtime.getURL("icons/icon128.png")

  let button = null
  let panel = null
  let timer = null

  function getPlayer() {
    return document.querySelector("#movie_player")
  }

  function getVideo() {
    return document.querySelector("video.html5-main-video")
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "00:00"

    const minutes = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }

  function createButton() {
    const player = getPlayer()

    if (!player || (button && button.isConnected)) return

    button = document.createElement("button")
    button.type = "button"
    button.title = "RAWords Video"
    button.setAttribute("aria-label", "Відкрити RWords Video")

    button.style.cssText = `
      position: absolute;
      top: 12px;
      right: 12px;
      width: 40px;
      height: 40px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.45);
      cursor: pointer;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
    `

    const img = document.createElement("img")
    img.src = ICON
    img.alt = ""
    img.style.cssText = `
      width: 32px;
      height: 32px;
      object-fit: contain;
    `

    button.appendChild(img)

    button.addEventListener("click", (event) => {
      event.preventDefault()
      event.stopPropagation()
      togglePanel()
    })

    player.appendChild(button)
  }

  function createPanel() {
    const below = document.querySelector("#below")

    if (!below) return

    const host = document.createElement("div")
    host.id = "rwords-video-panel"
    host.style.cssText = "width:100%;margin:12px 0;"

    const shadow = host.attachShadow({ mode: "open" })

    shadow.innerHTML = `
      <style>
        * {
          box-sizing: border-box;
        }

        .box {
          padding: 16px;
          border: 1px solid #d1d5db;
          border-radius: 12px;
          background: #fff;
          color: #222;
          font: 14px Arial, sans-serif;
        }

        .head {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .logo {
          width: 32px;
          height: 32px;
          object-fit: contain;
        }

        .title {
          font-size: 17px;
          font-weight: 700;
        }

        .time {
          margin-left: auto;
          color: #2563eb;
          font-weight: 700;
          font-size: 15px;
        }

        .caption {
          min-height: 48px;
          padding: 12px;
          border-radius: 8px;
          background: #f1f5f9;
          font-size: 17px;
          line-height: 1.5;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .hint {
          margin-top: 10px;
          color: #64748b;
          font-size: 12px;
        }
      </style>

      <div class="box">
        <div class="head">
          <img class="logo" src="${ICON}" alt="">
          <span class="title">RAWords Video</span>
          <span class="time">00:00</span>
        </div>

        <div class="caption">
          Очікую субтитри YouTube…
        </div>

        <div class="hint">
          Увімкни субтитри у відеоплеєрі YouTube.
        </div>
      </div>
    `

    below.prepend(host)

    panel = {
      host,
      shadow,
    }

    startReading()
  }

  function startReading() {
    stopReading()

    timer = setInterval(() => {
      if (!panel || !panel.host.isConnected) {
        stopReading()
        panel = null
        return
      }

      const video = getVideo()

      const timeEl = panel.shadow.querySelector(".time")
      const captionEl = panel.shadow.querySelector(".caption")

      if (video) {
        timeEl.textContent = formatTime(video.currentTime)
      }

      const segments = [...document.querySelectorAll(".ytp-caption-segment")]

      const caption = segments
        .map((element) => element.textContent.trim())
        .filter(Boolean)
        .join(" ")

      captionEl.textContent = caption || "Субтитри зараз не відображаються…"
    }, 250)
  }

  function stopReading() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function togglePanel() {
    if (panel) {
      panel.host.remove()
      panel = null
      stopReading()
      return
    }

    createPanel()
  }

  function init() {
    createButton()

    if (panel && !panel.host.isConnected) {
      panel = null
      stopReading()
    }
  }

  const observer = new MutationObserver(() => {
    init()
  })

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  })

  init()
})()
