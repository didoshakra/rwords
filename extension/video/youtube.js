// video/youtube.js
;(() => {
  if (window.__rwordsVideoLoaded) return
  window.__rwordsVideoLoaded = true

  const ICON = chrome.runtime.getURL("icons/icon128.png")
  const PREFIX = "rwords-video"

  let button = null
  let panel = null
  let timer = null
  let requestId = 0
  let subtitles = []

  function formatTime(seconds) {
    const value = Math.max(0, Math.floor(seconds || 0))
    const h = Math.floor(value / 3600)
    const m = Math.floor((value % 3600) / 60)
    const s = value % 60

    return h
      ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  }

  function getVideo() {
    return document.querySelector("video.html5-main-video")
  }

  function createButton() {
    const player = document.querySelector("#movie_player")
    if (!player || (button && button.isConnected)) return

    button = document.createElement("button")
    button.type = "button"
    button.title = "RAWords Video"
    button.style.cssText = `
      position:absolute;top:12px;right:12px;
      width:40px;height:40px;padding:0;
      border:0;border-radius:50%;
      background:rgba(0,0,0,.45);
      cursor:pointer;z-index:9999;
    `

    const img = document.createElement("img")
    img.src = ICON
    img.alt = ""
    img.style.cssText = "width:32px;height:32px;object-fit:contain"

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
    if (!below || panel) return

    const host = document.createElement("div")
    host.id = "rwords-video-panel"
    host.style.cssText = "width:100%;margin:12px 0"

    const shadow = host.attachShadow({ mode: "open" })

    shadow.innerHTML = `
      <style>
        * { box-sizing:border-box }
        .box {
          padding:16px;border:1px solid #d1d5db;
          border-radius:12px;background:#fff;color:#222;
          font:14px Arial,sans-serif;
        }
        .head { display:flex;align-items:center;gap:10px;margin-bottom:12px }
        .logo { width:32px;height:32px;object-fit:contain }
        .title { font-size:17px;font-weight:700 }
        .time { margin-left:auto;color:#2563eb;font-weight:700 }
        .caption {
          min-height:48px;padding:12px;border-radius:8px;
          background:#f1f5f9;font-size:16px;line-height:1.5;
        }
        .actions { display:flex;gap:8px;margin-top:12px;align-items:center }
        button {
          border:0;border-radius:6px;padding:9px 14px;
          background:#2563eb;color:white;font-weight:600;cursor:pointer;
        }
        button:disabled { opacity:.6;cursor:wait }
        .status { color:#64748b;font-size:12px }
        .list {
          margin-top:14px;max-height:360px;overflow:auto;
          border-top:1px solid #e2e8f0;
        }
        .item {
          display:flex;gap:12px;padding:8px 4px;
          border-bottom:1px solid #e2e8f0;line-height:1.4;
        }
        .stamp {
          flex:0 0 55px;color:#2563eb;font-weight:600;
          font-variant-numeric:tabular-nums;
        }
        .text { overflow-wrap:anywhere }
        .empty { padding:12px 0;color:#64748b }
      </style>

      <div class="box">
        <div class="head">
          <img class="logo" src="${ICON}" alt="">
          <span class="title">RAWords Video</span>
          <span class="time">00:00</span>
        </div>

        <div class="caption">Поточні субтитри з'являться тут.</div>

        <div class="actions">
          <button class="load">Завантажити субтитри</button>
          <span class="status">Очікую завантаження</span>
        </div>

        <div class="list">
          <div class="empty">Повний список ще не завантажено.</div>
        </div>
      </div>
    `

    below.prepend(host)
    panel = { host, shadow }

    shadow.querySelector(".load").addEventListener("click", loadSubtitles)

    startReading()
  }

  function renderList(rows) {
    const list = panel.shadow.querySelector(".list")
    list.replaceChildren()

    rows.forEach((row) => {
      const item = document.createElement("div")
      item.className = "item"

      const stamp = document.createElement("span")
      stamp.className = "stamp"
      stamp.textContent = formatTime(row.start)

      const text = document.createElement("span")
      text.className = "text"
      text.textContent = row.text

      item.append(stamp, text)
      list.appendChild(item)
    })
  }

  function setStatus(message) {
    if (!panel) return
    panel.shadow.querySelector(".status").textContent = message
  }

  function loadSubtitles() {
    if (!panel) return

    const loadButton = panel.shadow.querySelector(".load")
    loadButton.disabled = true
    setStatus("Завантажую…")

    requestId += 1

    window.postMessage(
      {
        type: `${PREFIX}:load`,
        requestId,
      },
      "*",
    )
  }

  window.addEventListener("message", (event) => {
    if (event.source !== window || !panel) return

    const data = event.data
    if (!data?.type?.startsWith(PREFIX + ":")) return
    if (data.requestId !== requestId) return

    const loadButton = panel.shadow.querySelector(".load")
    loadButton.disabled = false

    if (data.type === `${PREFIX}:error`) {
      setStatus(data.message)
      return
    }

    if (data.type === `${PREFIX}:result`) {
      subtitles = data.rows
      renderList(subtitles)
      setStatus(`${subtitles.length} фрагментів · ${data.trackName}`)
    }
  })

  function startReading() {
    stopReading()

    timer = setInterval(() => {
      if (!panel?.host.isConnected) {
        stopReading()
        panel = null
        return
      }

      const video = getVideo()
      if (video) {
        panel.shadow.querySelector(".time").textContent = formatTime(video.currentTime)
      }

      const caption = [...document.querySelectorAll(".ytp-caption-segment")]
        .map((element) => element.textContent.trim())
        .filter(Boolean)
        .join(" ")

      panel.shadow.querySelector(".caption").textContent = caption || "Субтитри зараз не відображаються…"
    }, 250)
  }

  function stopReading() {
    if (timer) clearInterval(timer)
    timer = null
  }

  function togglePanel() {
    if (panel) {
      panel.host.remove()
      panel = null
      stopReading()
    } else {
      createPanel()
    }
  }

  function init() {
    createButton()

    if (panel && !panel.host.isConnected) {
      panel = null
      stopReading()
    }
  }

  new MutationObserver(init).observe(document.documentElement, {
    childList: true,
    subtree: true,
  })

  init()
})()
    