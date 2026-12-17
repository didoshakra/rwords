    // app/words/reader/page.js
    "use client"

    import { useState, useEffect, useLayoutEffect, useMemo, useRef, useCallback, Fragment } from "react"
    import { useSession } from "next-auth/react"
    import { addWordFromReader, getOrCreateInboxTopic, getUserWordsSet } from "@/app/actions/words/wordActions"
    import { splitSentences } from "@/lib/splitSentences"
    import { useWordPlayer, DEFAULT_PLAYER_SETTINGS } from "@/app/hooks/useWordPlayer"
    import PlayerSettingsPanel, {
    ALL_TYPES,
    loadSavedSettings,
    saveSettings,
    } from "@/app/components/study/PlayerSettingsPanel"
    import { CtrlButton } from "@/app/components/study/StudyPlayer"
    import { useSettings, langName } from "@/lib/settings"
    import LangBar from "@/app/components/settings/LangBar"

    // Переклад через відкритий маршрут (lib/wordsCore не можна імпортувати в клієнтський код: він тягне postgres)
    async function translateViaApi(text, from, to) {
    const res = await fetch("/api/translator/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, from, to }),
    })
    if (!res.ok) throw new Error("Не вдалося перекласти")
    const data = await res.json()
    return data?.translation ?? ""
    }

    // Мова тексту читання (коди from/to беруться з налаштувань):
    // "tran" = текст мовою ПЕРЕКЛАДУ: виділене → «Переклад», переклад мовою оригіналу → «Оригінал»
    // "orig" = текст мовою ОРИГІНАЛУ: виділене → «Оригінал», переклад мовою перекладу → «Переклад»
    function getLangs(from, to) {
    return {
        tran: {
        column: "translation",
        from: to,
        to: from,
        hint: `Виділене (${to}) піде в «Переклад», переклад (${from}) в «Оригінал»`,
        },
        orig: {
        column: "word",
        from: from,
        to: to,
        hint: `Виділене (${from}) піде в «Оригінал», переклад (${to}) в «Переклад»`,
        },
    }
    }

    function TextLangSwitch({ value, onChange, langs, settings }) {
    const btn = (active) =>
        "px-3 py-1.5 text-sm rounded-lg border transition-colors " +
        (active
        ? "bg-amber-400 border-amber-500 text-gray-900 font-semibold"
        : "border-gray-200 text-gray-500 hover:bg-gray-50")
    return (
        <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-600">Мова тексту:</span>
            <button type="button" className={btn(value === "tran")} onClick={() => onChange("tran")}>
            Переклад ({langName(settings.toLang)})
            </button>
            <button type="button" className={btn(value === "orig")} onClick={() => onChange("orig")}>
            Оригінал ({langName(settings.fromLang)})
            </button>
        </div>
        <span className="text-xs text-gray-400">{langs[value].hint}</span>
        </div>
    )
    }
    // ─── Попап ──────────────────────────────────────────────────────────────────

    function WordPopup({
    selectedText,
    anchor = { top: 0, left: 0 },
    topicId,
    pageTitle,
    onEnsureTopic,
    userId,
    knownWords,
    onClose,
    onAdded,
    type,
    lang,
    langs,
    }) {
    const [translation, setTranslation] = useState("")
    const [loadingTranslation, setLoadingTranslation] = useState(true)
    const [step, setStep] = useState("idle") // idle | needTitle | adding | duplicate | added | error
    const [dupInfo, setDupInfo] = useState("")
    const [localTitle, setLocalTitle] = useState("")
    const [noTranslate, setNoTranslate] = useState(false) // разовий перемикач
    const [coords, setCoords] = useState({ top: anchor.top + 10, left: anchor.left })
    const popupRef = useRef(null)
    const textareaRef = useRef(null)

    const L = langs[lang]
    const POPUP_WIDTH = 700
    const MAX_TEXTAREA_HEIGHT = 160

    // Переклад при відкритті (напрям залежить від мови тексту)
    useEffect(() => {
        let cancelled = false
        setStep("idle")
        setTranslation("")
        if (noTranslate) {
        setLoadingTranslation(false)
        return
        }
        setLoadingTranslation(true)
        translateViaApi(selectedText, L.from, L.to)
        .then((t) => !cancelled && setTranslation(t))
        .catch(() => !cancelled && setTranslation(""))
        .finally(() => !cancelled && setLoadingTranslation(false))
        return () => {
        cancelled = true
        }
    }, [selectedText, noTranslate, L.from, L.to])

    // Закриття по кліку поза попапом
    useEffect(() => {
        const handler = (e) => {
        if (popupRef.current && !popupRef.current.contains(e.target)) onClose()
        }
        const timer = setTimeout(() => document.addEventListener("mousedown", handler), 100)
        return () => {
        clearTimeout(timer)
        document.removeEventListener("mousedown", handler)
        }
    }, [onClose])

    // Авторозмір textarea під довжину перекладу, з межею висоти
    useEffect(() => {
        if (textareaRef.current) {
        textareaRef.current.style.height = "auto"
        const next = Math.min(textareaRef.current.scrollHeight, MAX_TEXTAREA_HEIGHT)
        textareaRef.current.style.height = next + "px"
        }
    }, [translation, loadingTranslation])

    // Позиціонування: зліва під останнім рядком виділення, з межами екрану
    useLayoutEffect(() => {
        if (!popupRef.current) return
        const popupHeight = popupRef.current.offsetHeight
        const left = Math.min(Math.max(anchor.left, 8), window.innerWidth - POPUP_WIDTH - 8)
        const top =
        anchor.top + 10 + popupHeight > window.innerHeight ? Math.max(anchor.top - popupHeight - 10, 8) : anchor.top + 10
        setCoords({ top, left })
    }, [translation, loadingTranslation, step, dupInfo, anchor, noTranslate])

    const handleAdd = async (force = false) => {
        if (!userId) return
        setStep("adding")
        try {
        let activeTopicId = topicId
        if (!activeTopicId) {
            const title = (pageTitle || localTitle).trim()
            if (!title) {
            setStep("needTitle")
            return
            }
            const result = await onEnsureTopic(title)
            activeTopicId = result.topicId
        }
        const result = await addWordFromReader(
            selectedText,
            noTranslate ? "" : translation,
            activeTopicId,
            force,
            type,
            L.column,
        )
        if (result.status === "duplicate") {
            setStep("duplicate")
            setDupInfo(result.existingIn)
        } else {
            setStep("added")
            onAdded(selectedText)
            setTimeout(onClose, 1000)
        }
        } catch {
        setStep("error")
        }
    }

    return (
      <div
        ref={popupRef}
        style={{
          position: "fixed",
          top: coords.top,
          left: coords.left,
          width: POPUP_WIDTH,
          maxHeight: "70vh",
          overflowY: "auto",
          zIndex: 1000,
        }}
        className="relative bg-kBg dark:bg-pBg1D border border-kBor dark:border-hBorderD text-kOn dark:text-pOn1D rounded-xl shadow-2xl p-4 flex flex-col gap-3"
      >
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-pOn dark:text-pOnD opacity-40 hover:opacity-80 text-xl leading-none"
        >
          ×
        </button>

        {/* Куди піде виділене + разовий перемикач */}
        <div className="flex flex-wrap items-center gap-2 pr-6">
          <span className="text-xs text-pOn dark:text-pOnD opacity-70 flex-1 min-w-[240px]">
            Мова тексту: <b>{L.from}</b>. {L.hint}
          </span>
          <button
            type="button"
            onClick={() => setNoTranslate((v) => !v)}
            className={
              "text-xs rounded-lg px-2 py-1.5 border transition-colors " +
              (noTranslate
                ? "bg-bt1Bg dark:bg-bt1BgD border-bt1Bg dark:border-bt1BgD text-bt1On dark:text-bt1OnD font-semibold"
                : "bg-fBg dark:bg-fBgD border-fBor dark:border-fBorD text-fOn dark:text-fOnD hover:bg-pBg1 dark:hover:bg-pBg1D")
            }
          >
            {noTranslate ? "✓ Без перекладу" : "Без перекладу"}
          </button>
        </div>

        {/* Переклад */}
        {!noTranslate &&
          (loadingTranslation ? (
            <div className="text-sm text-pOn dark:text-pOnD opacity-60 animate-pulse py-1 pr-5">Перекладаємо...</div>
          ) : (
            <textarea
              ref={textareaRef}
              style={{ maxHeight: MAX_TEXTAREA_HEIGHT, overflowY: "auto" }}
              className="bg-fBg dark:bg-fBgD text-fOn dark:text-fOnD border border-fBor dark:border-fBorD rounded-lg px-2 py-1.5 text-sm w-full resize-none focus:outline-none focus:border-fBorFocus dark:focus:border-fBorFocusD focus:ring-2 focus:ring-teal-100 pr-5"
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              placeholder={`Переклад (${L.to})`}
              rows={1}
            />
          ))}

        {/* Вже є у словнику */}
        {knownWords.has(selectedText.toLowerCase()) && step === "idle" && (
          <div className="text-xs text-emerald-600 bg-emerald-50 rounded-lg px-2 py-1.5">✓ Вже є у вашому словнику</div>
        )}

        {/* Не залогінений */}
        {!userId && (
          <div className="text-xs text-amber-600 bg-amber-50 rounded-lg px-2 py-1.5">
            Увійдіть, щоб додавати слова в словник
          </div>
        )}

        {/* Статуси */}
        {userId && step === "added" && (
          <div className="text-sm text-emerald-600 font-medium text-center py-1">✓ Додано!</div>
        )}
        {userId && step === "error" && (
          <div className="text-sm text-red-500 text-center">Помилка, спробуйте ще раз</div>
        )}

        {userId && step === "duplicate" && (
          <div className="flex flex-col gap-2">
            <div className="text-xs text-amber-700 bg-amber-50 rounded-lg px-2 py-1.5">
              Вже є в: <span className="font-medium">{dupInfo}</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleAdd(true)}
                className="flex-1 text-xs bg-bt1Bg dark:bg-bt1BgD text-bt1On dark:text-bt1OnD rounded-lg px-2 py-1.5 hover:bg-bt1BgHov dark:hover:bg-bt1BgHovD transition-colors"
              >
                Все одно додати
              </button>
              <button
                onClick={onClose}
                className="flex-1 bg-kBg dark:bg-pBg1D border border-kBor dark:border-hBorderD text-pOn dark:text-pOnD rounded-lg px-2 py-1.5 hover:bg-pBg1 dark:hover:bg-pBg1D transition-colors"
              >
                Відмінити
              </button>
            </div>
          </div>
        )}

        {/* Запит назви тексту — лише якщо тема ще не створена і назва ніде не вказана */}
        {userId && step === "needTitle" && (
          <div className="flex flex-col gap-2">
            <div className="bg-fBg dark:bg-fBgD text-fOn dark:text-fOnD border border-fBor dark:border-fBorD rounded-lg px-2 py-1.5 text-sm w-full focus:outline-none focus:border-fBorFocus dark:focus:border-fBorFocusD focus:ring-2 focus:ring-teal-100 pr-5">
              Вкажіть назву тексту — вона стане назвою теми
            </div>
            <input
              autoFocus
              type="text"
              value={localTitle}
              onChange={(e) => setLocalTitle(e.target.value)}
              placeholder="Наприклад: Harry Potter ch.1"
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
            />
            <button
              onClick={() => handleAdd(false)}
              disabled={!localTitle.trim()}
              className="w-full bg-bt1Bg dark:bg-bt1BgD text-bt1On dark:text-bt1OnD text-sm rounded-lg px-3 py-2 hover:bg-bt1BgHov dark:hover:bg-bt1BgHovD disabled:opacity-40 transition-colors font-medium"
            >
              Зберегти і додати
            </button>
          </div>
        )}

        {/* Кнопка додати */}
        {userId && (step === "idle" || step === "adding") && (
          <button
            onClick={() => handleAdd(false)}
            disabled={step === "adding" || loadingTranslation}
            className="w-full bg-bt1Bg dark:bg-bt1BgD text-bt1On dark:text-bt1OnD text-sm rounded-lg px-3 py-2 hover:bg-bt1BgHov dark:hover:bg-bt1BgHovD disabled:opacity-40 transition-colors font-medium"
          >
            {step === "adding" ? "Додаємо..." : "Додати в словник"}
          </button>
        )}
      </div>
    )
    }

    // ─── Підсвічування тексту ───────────────────────────────────────────────────

    const cleanWord = (s) => s.replace(/[^a-zA-ZÀ-öø-ÿА-яҐґєіїЄІЇ]/g, "").toLowerCase()

    // Яскраві стилі: слово у словнику (зелене тло), додано зараз (блакитне тло з підкресленням)
    // const KNOWN_CLS = "bg-emerald-200 text-emerald-900 font-semibold rounded px-0.5"
    // const ADDED_CLS = "bg-sky-300 text-sky-950 font-semibold underline decoration-2 underline-offset-2 rounded px-0.5"

    // Слова виділяються тільки кольором тексту
    const KNOWN_CLS = "text-levelHover font-semibold"
    const ADDED_CLS = "text-infoMsg dark:text-infoMsgD font-semibold underline decoration-1 underline-offset-2"

    function renderHighlightedText(text, knownWords, addedInSession) {
    const tokens = text.split(/(\s+)/)
    return tokens.map((token, i) => {
        const clean = cleanWord(token)
        if (!clean) return <span key={i}>{token}</span>
        if (addedInSession.has(clean)) {
        return (
            <span key={i} className={ADDED_CLS}>
            {token}
            </span>
        )
        }
        if (knownWords.has(clean)) {
        return (
            <span key={i} className={KNOWN_CLS}>
            {token}
            </span>
        )
        }
        return <span key={i}>{token}</span>
    })
    }

    // ─── Основна сторінка ────────────────────────────────────────────────────────

    export default function ReaderPage() {
    const { data: session } = useSession()
    const user = session?.user
    const { settings, from, to } = useSettings()
    const langs = useMemo(() => getLangs(from, to), [from, to])

    const [textTitle, setTextTitle] = useState("")
    const [text, setText] = useState("")
    const [readMode, setReadMode] = useState(false)
    const [textLang, setTextLang] = useState("tran") // разовий перемикач: мова тексту читання;

    const [topicId, setTopicId] = useState(null)
    const [topicName, setTopicName] = useState("")
    const [sectionName, setSectionName] = useState("")

    const [knownWords, setKnownWords] = useState(new Set())
    const [addedInSession, setAddedInSession] = useState(new Set())
    const [addedCount, setAddedCount] = useState(0)

    const [popup, setPopup] = useState(null)
    const readerRef = useRef(null)
    const activeRef = useRef(null)

    // ── Озвучка ───────────────────────────────────────────────────
    const [cfg, setCfg] = useState(() => ({ ...DEFAULT_PLAYER_SETTINGS, types: ALL_TYPES }))
    const [panelOpen, setPanelOpen] = useState(false)
    const [started, setStarted] = useState(false)
    const [textFirst, setTextFirst] = useState(true) // лише цей сеанс: true = спочатку текст, потім переклад
    const [kick, setKick] = useState(false)
    const cfgRef = useRef(cfg)
    cfgRef.current = cfg
    const wasRunningRef = useRef(false)
    const pendingRef = useRef(new Set())

    // Спільні налаштування плеєра з localStorage
    useEffect(() => {
        setCfg((prev) => ({ ...prev, ...loadSavedSettings() }))
    }, [])

    // Речення з пробілами (для екрана) і чистий текст (для озвучки)
    const sents = useMemo(() => (readMode ? splitSentences(text, { keepWhitespace: true }) : []), [readMode, text])
    const spoken = useMemo(() => sents.map((s) => s.replace(/\s+/g, " ").trim()), [sents])
    // Колонка «word» озвучується мовою uk, «translation» мовою en (налаштування плеєра).
    // EN-текст: у translation, переклад у word. UA-текст: у word, переклад у translation.
    // Об'єкти навмисно змінюємо на місці, коли приходить переклад: хук читає їх у момент відтворення.
    const words = useMemo(
        () =>
        spoken.map((t, i) =>
            textLang === "tran"
            ? { id: i, word: "", translation: t, topic_id: 1, type: "sentence" }
            : { id: i, word: t, translation: "", topic_id: 1, type: "sentence" },
        ),
        [spoken, textLang],
    )
    const plainWords = useMemo(
        () =>
        spoken.map((t, i) =>
            textLang === "tran"
            ? { id: i, word: "", translation: t, topic_id: 1, type: "sentence" }
            : { id: i, word: t, translation: "", topic_id: 1, type: "sentence" },
        ),
        [spoken, textLang],
    )

    // reverseOrder: true = спочатку translation. Для EN текст у translation, для UA у word.
    // reverseOrder: true = спочатку translation. Для "tran" текст у translation, для "orig" у word.
    // Мови озвучки беруться з налаштувань сайту.
    const hookCfg = {
        ...cfg,
        fromLang: settings.fromLang,
        toLang: settings.toLang,
        reverseOrder: textLang === "tran" ? textFirst : !textFirst,
        repeatTranslation: false,
        repeatVoice: "",
    }
    const p = useWordPlayer(cfg.speakTranslation ? words : plainWords, hookCfg)
    const c = p.commands

    // Підвантаження перекладу наперед (лише якщо ввімкнено озвучку перекладу)
    const fetchTrans = useCallback(
        async (from, count) => {
        if (!cfgRef.current.speakTranslation) return
        const end = Math.min(from + count, words.length)
        for (let i = Math.max(from, 0); i < end; i++) {
            const w = words[i]
            if (w.fetched || pendingRef.current.has(w)) continue
            pendingRef.current.add(w)
            const L = langs[textLang]
            try {
            if (textLang === "tran") w.word = await translateViaApi(w.translation, L.from, L.to)
            else w.translation = await translateViaApi(w.word, L.from, L.to)
            } catch {
            if (textLang === "tran") w.word = ""
            else w.translation = ""
            }
            w.fetched = true
            pendingRef.current.delete(w)
        }
        },
        [words, textLang, langs],
    )

    useEffect(() => {
        if (readMode && started) fetchTrans(p.index, 3)
    }, [readMode, started, p.index, cfg.speakTranslation, fetchTrans])

    useEffect(() => {
        if (started) activeRef.current?.scrollIntoView({ block: "center", behavior: "smooth" })
    }, [started, p.index])

    // Перезапуск поточного речення після зміни порядку чи налаштувань
    useEffect(() => {
        if (!kick) return
        setKick(false)
        fetchTrans(p.index, 2).then(() => c.repeat())
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [kick])

    const play = async (i) => {
        setStarted(true)
        await fetchTrans(i, 2)
        c.playFrom(i)
    }

    const handleToggle = () => {
        if (p.isRunning) {
        c.pause()
        return
        }
        setStarted(true)
        fetchTrans(p.finished ? 0 : p.index, 2).then(() => c.resume())
    }

    const handleSentenceClick = (i) => {
        if (window.getSelection()?.toString().trim()) return // виділення слів не запускає озвучку
        play(i)
    }

    const toggleReverse = () => {
        setTextFirst((v) => !v)
        if (p.isRunning) setKick(true)
    }

    const toggleLoop = () =>
        setCfg((prev) => {
        const next = { ...prev, loop: !prev.loop }
        saveSettings(next)
        return next
        })

    const toggleSpeakTranslation = () =>
        setCfg((prev) => {
        const next = { ...prev, speakTranslation: !prev.speakTranslation }
        saveSettings(next)
        return next
        })

    const openPanel = () => {
        wasRunningRef.current = p.isRunning
        c.pause()
        setPanelOpen(true)
    }

    const saveCfg = (next) => {
        setCfg(next)
        saveSettings(next)
        setPanelOpen(false)
        if (wasRunningRef.current) setKick(true)
    }

    // Зміна мови тексту: зупиняємо озвучку, переклади для озвучки завантажаться заново
    const changeTextLang = (l) => {
        if (l === textLang) return
        c.pause()
        setStarted(false)
        setPopup(null)
        setAddedInSession(new Set())
        setTextLang(l)
    }

    // Додати поточне речення в словник одним кліком (тип sentence)
    const handleAddSentence = () => {
        if (!started || !spoken[p.index]) return
        c.pause()
        const r = activeRef.current?.getBoundingClientRect()
        const cont = readerRef.current.getBoundingClientRect()
        setPopup({
        text: spoken[p.index],
        type: "sentence",
        anchor: { left: cont.left, top: r ? r.bottom : cont.top },
        })
    }

    // Гарячі клавіші: пробіл, стрілки
    const keyRef = useRef(null)
    keyRef.current = (e) => {
        const tag = e.target?.tagName
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return
        if (popup || panelOpen) return
        if (e.key === " ") {
        if (tag === "BUTTON") return
        e.preventDefault()
        handleToggle()
        } else if (e.key === "ArrowRight") {
        setStarted(true)
        c.next()
        } else if (e.key === "ArrowLeft") {
        setStarted(true)
        c.back()
        }
    }
    useEffect(() => {
        if (!readMode) return
        const onKey = (e) => keyRef.current?.(e)
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [readMode])

    // ── Слова юзера для підсвічування (колонка залежить від мови тексту) ──
    useEffect(() => {
        if (!user?.id) return
        getUserWordsSet(langs[textLang].column)
        .then((ws) => setKnownWords(new Set(ws)))
        .catch(() => {})
    }, [user, textLang])

    // Тема НЕ створюється тут, лише при першому додаванні слова
    const handleStartReading = () => {
        if (!text.trim()) return
        setStarted(false)
        setReadMode(true)
    }

    const handleBackToEdit = () => {
        c.stop()
        setStarted(false)
        setReadMode(false)
        setPopup(null)
    }

    const ensureTopic = useCallback(async (title) => {
        const result = await getOrCreateInboxTopic(title)
        setTopicId(result.topicId)
        setTopicName(result.topicName)
        setSectionName(result.sectionName)
        return result
    }, [])

    // mouseup: попап після виділення слова чи фрази
    useEffect(() => {
        if (!readMode) return
        const handleMouseUp = () => {
        setTimeout(() => {
            const selection = window.getSelection()
            // Прибираємо пунктуацію по краях виділення ("word," → "word"), щоб у БД і в підсвітці було те саме
            const selected = (selection?.toString() || "").trim().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
            if (!selected || selected.length < 2) return
            if (!selection.rangeCount) return
            if (readerRef.current && !readerRef.current.contains(selection.anchorNode)) return

            const range = selection.getRangeAt(0)
            const rects = range.getClientRects()
            const lastRect = rects.length > 0 ? rects[rects.length - 1] : range.getBoundingClientRect()
            const containerRect = readerRef.current.getBoundingClientRect()

            setPopup({
            text: selected,
            anchor: { left: containerRect.left, top: lastRect.bottom },
            })
        }, 10)
        }
        document.addEventListener("mouseup", handleMouseUp)
        return () => document.removeEventListener("mouseup", handleMouseUp)
    }, [readMode])

    const handleAdded = useCallback((word) => {
        setAddedCount((n) => n + 1)
        const lower = word.trim().toLowerCase()
        // Підсвітка по словах лише для одного слова; фрази й речення не підсвічуємо
        const extra = /\s/.test(lower) ? [] : [cleanWord(lower)].filter(Boolean)
        setKnownWords((prev) => new Set([...prev, lower, ...extra]))
        setAddedInSession((prev) => new Set([...prev, ...extra]))
    }, [])

    const handleClosePopup = useCallback(() => {
        setPopup(null)
        window.getSelection()?.removeAllRanges()
    }, [])

    return (
      <main className={"max-w-3xl mx-auto p-4 min-h-screen " + (readMode ? "pb-32" : "")}>
        {/* Заголовок */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-h1On text-2xl font-bold">Читач</h1>
              <p className="text-sm text-pOn dark:text-pOnD opacity-60">Читайте, слухайте та поповнюйте словник</p>
            </div>

            <button
              type="button"
              onClick={() => window.open("/help/reader", "_blank", "noopener")}
              title="Довідка"
              aria-label="Довідка"
              className="w-7 h-7 rounded-full bg-bt1Bg dark:bg-bt1BgD text-bt1On dark:text-bt1OnD text-sm font-semibold hover:opacity-80"
            >
              ?
            </button>
          </div>

          <div className="flex items-center gap-2">
            {readMode && addedCount > 0 && (
              <span className="text-sm text-infoMsg dark:text-infoMsgD bg-pBg1 dark:bg-pBg1D rounded-lg px-3 py-1.5">
                +{addedCount} додано
              </span>
            )}

            {readMode && (
              <button
                onClick={handleBackToEdit}
                className="text-sm px-3 py-2 rounded-lg border border-kBor dark:border-hBorderD text-pOn dark:text-pOnD hover:bg-pBg1 dark:hover:bg-pBg1D transition-colors"
              >
                ← Змінити текст
              </button>
            )}
          </div>
        </div>

        {/* Режим вводу */}
        {!readMode && (
          <div className="bg-kBg dark:bg-pBg1D border border-kBor dark:border-hBorderD rounded-2xl p-4 sm:p-6 shadow-sm flex flex-col gap-5">
            <LangBar />
            <TextLangSwitch value={textLang} onChange={changeTextLang} langs={langs} settings={settings} />
            <div>
              <label className="block text-sm font-medium text-hOn dark:text-hOnD mb-1">
                Назва тексту{" "}
                <span className="text-pOn dark:text-pOnD opacity-60 font-normal">
                  (стане темою у вашій секції; можна вказати пізніше)
                </span>
              </label>
              <input
                type="text"
                value={textTitle}
                onChange={(e) => setTextTitle(e.target.value)}
                placeholder="Наприклад: Harry Potter ch.1"
                className="w-full bg-fBg dark:bg-fBgD text-fOn dark:text-fOnD border border-fBor dark:border-fBorD rounded-xl p-4 text-base leading-relaxed resize-y focus:outline-none focus:border-fBorFocus dark:focus:border-fBorFocusD"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-hOn dark:text-hOnD mb-1">Текст</label>
              <textarea
                autoFocus
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Вставте або введіть текст для читання..."
                //   className="w-full border border-gray-200 rounded-xl p-4 text-base leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-blue-200"
                className="w-full p-4 text-base leading-relaxed resize-none bg-fBg dark:bg-fBgD text-fOn dark:text-fOnD border border-fBor dark:border-fBorD rounded-xl px-3 py-2 focus:outline-none focus:border-fBorFocus dark:focus:border-fBorFocusD"
                rows={14}
              />
            </div>
            <button
              onClick={handleStartReading}
              disabled={!text.trim()}
              className="w-full sm:w-auto sm:self-end bg-bt1Bg dark:bg-bt1BgD text-bt1On dark:text-bt1OnD px-6 py-3 rounded-xl text-sm font-semibold hover:bg-bt1BgHov dark:hover:bg-bt1BgHovD disabled:opacity-40 transition-colors"
            >
              Читати →
            </button>
          </div>
        )}

        {/* Режим читання */}
        {readMode && (
          <>
            <div className="mb-3">
              <TextLangSwitch value={textLang} onChange={changeTextLang} langs={langs} settings={settings} />
            </div>
            <div className="flex items-center gap-4 mb-4 text-xs text-pOn dark:text-pOnD opacity-70 flex-wrap">
              {sectionName && topicName && (
                <span className="text-pOn dark:text-pOnD opacity-70">
                  📥 <span className="font-medium text-pOn dark:text-pOnD">{sectionName}</span> →{" "}
                  <span className="font-medium text-pOn dark:text-pOnD">{topicName}</span>
                </span>
              )}

              <span className="flex items-center gap-1.5">
                <span className={KNOWN_CLS}>слово</span> у словнику
              </span>
              <span className="flex items-center gap-1.5">
                <span className={ADDED_CLS}>слово</span> додано зараз
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-tabTrBgSelHov dark:bg-tabTrBgSelD inline-block" />
                речення, що звучить
              </span>
            </div>

            <div
              ref={readerRef}
              className="bg-kBg dark:bg-pBg1D border border-kBor dark:border-hBorderD text-kOn dark:text-pOn1D rounded-2xl p-4 sm:p-6 md:p-8 shadow-sm leading-8 cursor-text whitespace-pre-line"
              style={{ fontFamily: "Georgia, serif", fontSize: "1.05rem", userSelect: "text" }}
            >
              {sents.map((s, i) => {
                const core = s.trimEnd()
                const tail = s.slice(core.length)
                const on = started && i === p.index
                return (
                  <Fragment key={i}>
                    <span
                      ref={on ? activeRef : null}
                      onClick={() => handleSentenceClick(i)}
                      className={
                        "rounded px-0.5 transition-colors " + (on ? "bg-tabTrBgSelHov dark:bg-tabTrBgSelD" : "")
                      }
                      style={{ boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
                    >
                      {renderHighlightedText(core, knownWords, addedInSession)}
                    </span>
                    {tail}
                  </Fragment>
                )
              })}
            </div>

            {!user && (
              <div className="mt-4 text-sm text-infoMsg dark:text-infoMsgD bg-pBg1 dark:bg-pBg1D border border-kBor dark:border-hBorderD rounded-xl p-3">
                Увійдіть в акаунт щоб додавати слова в словник
              </div>
            )}
          </>
        )}

        {/* Плашка озвучки */}
        {readMode && (
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-kBor dark:border-hBorderD bg-pBg/95 dark:bg-pBgD/95 p-2 sm:p-3 backdrop-blur-md shadow-lg">
            {!p.supported && (
              <p className="text-center text-xs text-infoMsg dark:text-infoMsgD">Цей браузер не підтримує озвучку.</p>
            )}
            {p.supported && p.missingLangs.length > 0 && (
              <p className="text-center text-xs text-infoMsg dark:text-infoMsgD">
                У системі немає голосу для: {p.missingLangs.join(", ")}.
              </p>
            )}
            <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2">
              <span className="text-sm tabular-nums text-pOn dark:text-pOnD opacity-70">
                {started ? p.index + 1 : 0} з {p.total}
              </span>
              <CtrlButton
                light
                onClick={() => {
                  setStarted(true)
                  c.back()
                }}
                label="Попереднє речення (←)"
                disabled={started && p.index === 0}
              >
                ◀
              </CtrlButton>
              <CtrlButton
                light
                onClick={handleToggle}
                label={p.isRunning ? "Пауза (пробіл)" : "Грати (пробіл)"}
                primary
              >
                {p.isRunning ? "⏸" : "▶"}
              </CtrlButton>
              <CtrlButton
                light
                onClick={() => {
                  setStarted(true)
                  c.next()
                }}
                label="Наступне речення (→)"
                disabled={p.index >= p.total - 1}
              >
                ▶
              </CtrlButton>
              <CtrlButton
                light
                onClick={toggleSpeakTranslation}
                primary={!!cfg.speakTranslation}
                label={cfg.speakTranslation ? "Озвучка перекладу: увімкнено" : "Озвучка перекладу: вимкнено"}
              >
                🌐
              </CtrlButton>
              <CtrlButton
                light
                onClick={toggleReverse}
                primary={!textFirst}
                disabled={!cfg.speakTranslation}
                disabledLabel="Спершу увімкніть озвучку перекладу (🌐)"
                label={
                  textFirst
                    ? "Зараз: спочатку текст, потім переклад. Поміняти (лише цей сеанс)"
                    : "Зараз: спочатку переклад, потім текст. Поміняти (лише цей сеанс)"
                }
              >
                ⇄
              </CtrlButton>
              <CtrlButton
                light
                onClick={handleAddSentence}
                label="Додати поточне речення в словник"
                disabled={!user || !started}
                disabledLabel={user ? "Спершу запустіть озвучку" : "Увійдіть, щоб додавати"}
              >
                ➕
              </CtrlButton>
              <CtrlButton
                light
                onClick={toggleLoop}
                primary={cfg.loop}
                label={cfg.loop ? "Цикл увімкнено" : "Цикл вимкнено"}
              >
                🔁
              </CtrlButton>
              <CtrlButton light onClick={openPanel} label="Налаштування">
                ⚙
              </CtrlButton>
            </div>
            <p className="mt-1 text-center text-xs text-pOn dark:text-pOnD opacity-70" role="status" aria-live="polite">
              {p.notice ||
                (p.finished
                  ? "✔ Кінець тексту"
                  : p.isRunning
                    ? (cfg.loop ? "🔁 Грає по колу" : "▶ Грає") + (cfg.speakTranslation ? " + переклад" : "")
                    : "⏸ Пауза")}
            </p>
          </div>
        )}

        {panelOpen && <PlayerSettingsPanel reader value={cfg} onSave={saveCfg} onClose={() => setPanelOpen(false)} />}

        {/* Попап */}
        {popup && (
          <WordPopup
            selectedText={popup.text}
            anchor={popup.anchor}
            type={popup.type}
            lang={textLang}
            langs={langs}
            topicId={topicId}
            pageTitle={textTitle}
            onEnsureTopic={ensureTopic}
            userId={user?.id}
            knownWords={knownWords}
            onClose={handleClosePopup}
            onAdded={handleAdded}
          />
        )}
      </main>
    )
    }
