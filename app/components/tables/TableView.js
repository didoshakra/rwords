// components/tables/TableView.js
// Оптимізовано // Працює для всіх рівнів
// Недоробл селект секш

import React, { useEffect, useState, useRef } from "react"
import { useSession } from "next-auth/react"
import { usePathname } from "next/navigation"
import {
  ChevronRight,
  ChevronDown,
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Upload,
  Download,
  Languages,
  Play,
  CircleHelp,
  UserRound,
  Check,
  X,
  Lock,
  FileText,
  CheckSquare,
  Square,
  Minus,
  Star,
  RefreshCw,
  Eye,
  Folder,
  List,
  CircleCheck,
  CircleAlert,
  Smartphone,
  Link2,
  CirclePlay,
  FolderOpen,
} from "lucide-react"

// Стилі оформлення — тільки візуальні класи
const primaryButton =
  "inline-flex items-center gap-1.5 bg-bt1Bg dark:bg-bt1BgD hover:bg-bt1BgHov text-bt1On dark:text-bt1OnD px-3 py-2 rounded-lg font-medium shadow-sm transition-colors"

const secondaryButton =
  "inline-flex items-center gap-1.5 bg-btBg dark:bg-btBgD hover:bg-btBgHov text-btOn dark:text-btOnD px-3 py-2 rounded-lg font-medium transition-colors"

const modalAction =
  "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-sm font-medium text-pOn dark:text-pOnD hover:bg-hBgHov dark:hover:bg-hBgHovD transition-colors disabled:opacity-40 disabled:cursor-not-allowed"

const modalSurface = "bg-pBg dark:bg-pBgD text-pOn dark:text-pOnD border border-kBor dark:border-hBorderD"

const inputSurface =
  "bg-fBg dark:bg-fBgD text-fOn dark:text-fOnD border border-fBor dark:border-fBorD focus:border-fBorFocus dark:focus:border-fBorFocusD"

function originInfo(item) {
  const where = item.origin === "site" ? "на сайті" : "в застосунку"
  if (!item.updated_at) return `Створено: ${where}`
  const date = new Date(Number(item.updated_at)).toLocaleString("uk-UA", { dateStyle: "short", timeStyle: "short" })
  return `Створено: ${where} · змінено ${date}`
}

// ── Хук для long press ────────────────────────────────────────────────────
function useLongPress(callback, ms = 600) {
  const timerRef = useRef(null)

  const start = () => {
    timerRef.current = setTimeout(() => {
      callback()
    }, ms)
  }

  const clear = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  return {
    onTouchStart: start,
    onTouchEnd: clear,
    onTouchMove: clear,
    onTouchCancel: clear,
  }
}

// ── Модалка перегляду тексту ──────────────────────────────────────────────
const fullUrl = (link) => (/^https?:\/\//i.test(link.trim()) ? link.trim() : `https://${link.trim()}`)

// Значок посилання секції чи теми; без посилання пусте місце тієї ж ширини
function LinkIcon({ link }) {
  if (!link?.trim()) return <span className="w-7 shrink-0" />
  const Icon = /youtube\.com|youtu\.be/i.test(link) ? CirclePlay : Link2
  return (
    <a
      href={fullUrl(link)}
      target="_blank"
      rel="noopener noreferrer"
      title={link}
      onClick={(e) => e.stopPropagation()}
      className="w-7 shrink-0 flex justify-center text-infoMsg dark:text-infoMsgD"
    >
      <Icon size={20} />
    </a>
  )
}

function ViewModal({ viewModal, onClose }) {
  if (!viewModal) return null
  const { item, col } = viewModal
  const value = item[col.accessor] ?? ""

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60"
      style={{ alignItems: "flex-end" }}
      onClick={onClose}
    >
      <div
        className={`${modalSurface} rounded-t-2xl shadow-2xl`}
        style={{
          width: "100%",
          maxWidth: "860px",
          height: "85vh",
          display: "flex",
          flexDirection: "column",
          padding: "16px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-3 shrink-0">
          <span className="font-semibold text-base truncate pr-2">{col.label}</span>
          <button
            onClick={onClose}
            className="text-hOn dark:text-hOnD hover:text-errorMsg dark:hover:text-errorMsgD text-xl shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {item.origin && <p className="text-xs opacity-70 mb-2 shrink-0">{originInfo(item)}</p>}

        <textarea
          readOnly
          autoFocus
          onFocus={(e) => e.target.select()}
          value={value}
          className={`flex-1 w-full resize-none rounded-lg p-3 text-[15px] leading-relaxed outline-none ${inputSurface}`}
        />
      </div>
    </div>
  )
}

// ── Рядок таблиці ─────────────────────────────────────────────────────────
function ItemRow({ item, columns, isSelected, toggleSelect, showOwnerMark, user, setViewModal, isActive }) {
  const timerRef = useRef(null)

  const startLongPress = (item, col) => {
    if (col.type && col.type !== "text") return
    timerRef.current = setTimeout(() => setViewModal({ item, col }), 600)
  }

  const clearLongPress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  return (
    <tr
      data-id={item.id}
      className={[
        "transition-colors duration-150",
        isSelected(item.id)
          ? "bg-tabTrBgSel dark:bg-tabTrBgSelD hover:bg-tabTrBgSelHov dark:hover:bg-tabTrBgSelHovD hover:text-tabTrOnHov"
          : "bg-tabTrBg dark:bg-tabTrBgD hover:bg-tabTrBgHov dark:hover:bg-tabTrBgHovD ",
        "border-b border-tabThBorder dark:border-tabThBorderD hover:text-tabTrOnHov ",
        isActive ? "outline outline-2 outline-levelHover outline-offset-[-2px]" : "",
        item.done ? "opacity-50" : "",
      ].join(" ")}
    >
      <td className="w-10 border-r border-tabThBorder dark:border-tabThBorderD p-2 text-center">
        <input
          type="checkbox"
          checked={isSelected(item.id)}
          onClick={(e) => e.stopPropagation()}
          onChange={() => toggleSelect(item.id)}
          className="h-4 w-4 accent-levelHover cursor-pointer"
        />
      </td>

      {showOwnerMark && (
        <td className="w-10 border-r border-tabThBorder dark:border-tabThBorderD p-2 text-center">
          {item.user_id === user?.id && <UserRound size={16} className="mx-auto text-levelHover" />}
        </td>
      )}

      {columns.map((col) => {
        const value = item[col.accessor]
        let content

        switch (col.type) {
          case "know":
          case "boolean":
            content = value ? <Check size={17} className="text-levelHover" /> : null
            break
          case "flag":
            content = value ? (
              <Star size={16} className="text-h2On dark:text-h2OnD fill-current" />
            ) : (
              <Star size={16} className="text-pOn/30 dark:text-pOnD/30" />
            )
            break
          case "done":
            content = value ? (
              <CheckSquare size={17} className="text-levelHover" />
            ) : (
              <Square size={17} className="text-pOn/40 dark:text-pOnD/40" />
            )
            break
          case "action":
            content = col.icon || "•"
            break
          case "status":
            content =
              value === "done" ? (
                <Check size={17} className="text-levelHover" />
              ) : value === "learning" ? (
                <RefreshCw size={16} className="text-infoMsg dark:text-infoMsgD" />
              ) : (
                <Eye size={16} className="text-pOn/50 dark:text-pOnD/50" />
              )
            break
          case "integer":
            content = value != null ? Math.floor(Number(value)) : "—"
            break
          default:
            content = value ?? ""
        }

        const isTextCol = !col.type || col.type === "text"

        return (
          <td
            key={col.accessor}
            className="border-l border-tabThBorder dark:border-tabThBorderD px-3 py-2.5 text-sm font-normal text-tabTrOn dark:text-tabTrOnD"
            style={{ minWidth: col.width, ...col.styleCell }}
            onDoubleClick={() => {
              if (isTextCol) setViewModal({ item, col })
            }}
            onClick={() => col.onCellClick?.(item)}
            onTouchStart={() => startLongPress(item, col)}
            onTouchEnd={clearLongPress}
            onTouchMove={clearLongPress}
            onTouchCancel={clearLongPress}
          >
            <span
              className="block overflow-hidden text-ellipsis whitespace-nowrap"
              style={{ cursor: isTextCol || col.onCellClick ? "pointer" : "default" }}
              title={
                isTextCol && typeof content === "string"
                  ? item.origin === "app"
                    ? `${content}\n${originInfo(item)}`
                    : content
                  : col.hintCell
                    ? col.hintCell(item)
                    : col.hint
              }
            >
              {isTextCol && item.origin === "app" && (
                <Smartphone size={14} className="inline-block mr-1 align-text-bottom opacity-70" />
              )}
              {content}
            </span>
          </td>
        )
      })}
    </tr>
  )
}

// ── Модалка меню CRUD для секцій і тем ────────────────────────────────────
function MenuModal({
  menuModal,
  onClose,
  onAdd,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  level1Head,
  level2Head,
  user,
  positionText,
  moveError, 
  notesMode,
  stats,
}) {
  if (!menuModal) return null

  const isSection = menuModal.type === "section"
  const canEdit =
    user &&
    !(notesMode && menuModal.item.origin === "app") &&
    ((!notesMode && user.role === "admin") || String(user.id) === String(menuModal.item.user_id))

  const actionCol =
    "flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-lg text-sm font-medium text-pOn dark:text-pOnD hover:bg-hBgHov dark:hover:bg-hBgHovD transition-colors disabled:opacity-40 disabled:cursor-not-allowed"

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
      <div
        data-keep-open="1"
        className={`${modalSurface} rounded-t-2xl sm:rounded-2xl shadow-2xl p-4 w-full max-w-md flex flex-col gap-2`}
      >
        <div className="flex items-center justify-between pb-3 border-b border-kBor dark:border-hBorderD">
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wide text-h1On dark:text-h1OnD">
              {isSection ? level2Head : level1Head}
            </div>
            <div className="font-semibold text-hOn dark:text-hOnD truncate">{menuModal.item.name}</div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-hBgHov dark:hover:bg-hBgHovD">
            <X size={19} />
          </button>
        </div>

        {stats && (
          <div className="flex flex-col gap-1.5 text-sm bg-kBg dark:bg-k1Bg border border-kBor dark:border-k1Bor rounded-lg px-3 py-2">
            {stats.topics != null && (
              <div className="flex items-center gap-2">
                <Folder size={16} />
                <span>Тем: {stats.topics}</span>
                <CircleCheck size={16} className="ml-3 text-levelHover" />
                <span>вибрано: {stats.selectedTopics}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <List size={16} />
              <span>
                {stats.label}: {stats.total}
              </span>
              <CircleCheck size={16} className="ml-3 text-levelHover" />
              <span>вибрано: {stats.selected}</span>
            </div>
            {stats.notFilled > 0 && (
              <div className="flex items-center gap-2 text-errorMsg dark:text-errorMsgD">
                <CircleAlert size={16} />
                <span>Без слова чи перекладу: {stats.notFilled}</span>
              </div>
            )}
          </div>
        )}

        {!notesMode && menuModal.item.link && (
          <a
            href={fullUrl(menuModal.item.link)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm underline break-all text-infoMsg dark:text-infoMsgD"
          >
            {menuModal.item.link}
          </a>
        )}

        {notesMode && !isSection && menuModal.item.comment && (
          <p className="text-sm py-1 whitespace-pre-wrap">Комент: {menuModal.item.comment}</p>
        )}

        {notesMode && !isSection && menuModal.item.origin && (
          <p className="text-xs opacity-70">{originInfo(menuModal.item)}</p>
        )}
        {positionText && <p className="text-xs opacity-70 text-center">{positionText}</p>}
        {moveError && <p className="text-sm text-errorMsg dark:text-errorMsgD text-center">{moveError}</p>}

        {(onMoveUp || onMoveDown) && (
          <div className="grid grid-cols-2 gap-2">
            <button onClick={onMoveUp} disabled={!canMoveUp} className={`${secondaryButton} justify-center`}>
              <ArrowUp size={17} /> Вище
            </button>
            <button onClick={onMoveDown} disabled={!canMoveDown} className={`${secondaryButton} justify-center`}>
              <ArrowDown size={17} /> Нижче
            </button>
          </div>
        )}

        <div className="grid grid-flow-col auto-cols-fr gap-2 pt-1">
          {onAdd && (
            <button
              className={actionCol}
              onClick={() => {
                onAdd()
                onClose()
              }}
            >
              <Plus size={22} className="text-levelHover" />
              Додати
            </button>
          )}
          {onEdit && (
            <button
              className={actionCol}
              disabled={!canEdit}
              title={!canEdit ? "Тільки власник може редагувати" : ""}
              onClick={() => {
                if (canEdit) {
                  onEdit()
                  onClose()
                }
              }}
            >
              {canEdit ? <Pencil size={22} className="text-levelHover" /> : <Lock size={22} />}
              Редагувати
            </button>
          )}
          {onDelete && (
            <button
              className={`${actionCol} text-errorMsg dark:text-errorMsgD hover:bg-errorMsg/10`}
              disabled={!canEdit}
              title={!canEdit ? "Тільки власник може видалити" : ""}
              onClick={() => {
                if (canEdit) {
                  onDelete()
                  onClose()
                }
              }}
            >
              {canEdit ? <Trash2 size={22} /> : <Lock size={22} />}
              Видалити
            </button>
          )}
        </div>

        <button
          onClick={onClose}
          className="mt-1 py-2.5 rounded-lg border border-kBor dark:border-hBorderD text-pOn dark:text-pOnD text-sm hover:bg-hBgHov dark:hover:bg-hBgHovD"
        >
          Закрити
        </button>
      </div>
    </div>
  )
}

// ── Основний компонент ─────────────────────────────────────────────────────
export default function TableView({
  data,
  dataLevel1,
  dataLevel2,
  level1Id,
  level2Id,
  level1Head = "Тема",
  level2Head = "Група",
  columns,
  title,
  onAdd,
  onEdit,
  onDelete,
  onAddSection,
  onEditSection,
  onDeleteSections,
  onAddTopic,
  onEditTopic,
  onDeleteTopics,
  onMoveTopic,
  onMoveSection,
  onClickCsv,
  translate,
  onTranslate,
  onThemeDownload,
  onExport,
  onPlay,
  onImportText,
  onSavePn,
  isPending,
  message,
  setMessage,
  actionsOk,
  setActionsOk,
  helpUrl,
  notesMode = false,
  onToggleFlag,
  onTopicClick,
}) {
  const showOwnerMark = true
  const { data: session, status } = useSession()
  const user = session?.user

  const [tData, setTData] = useState(data || [])
  const [level1, setLevel1] = useState(dataLevel1 || [])
  const [level2, setLevel2] = useState(dataLevel2 || [])

  const [isOrderChanged, setIsOrderChanged] = useState(false)
  const [selectedIds, setSelectedIds] = useState([])
  const [selectedLevel1, setSelectedLevel1] = useState([])
  const [selectedLevel2, setSelectedLevel2] = useState([])

  const tableContainerRef = useRef(null)

  const [openLevel2, setOpenLevel2] = useState([])
  const [openLevel1, setOpenLevel1] = useState([])
  const [viewModal, setViewModal] = useState(null)
  const [menuModal, setMenuModal] = useState(null)
  const [activeTopicId, setActiveTopicId] = useState(null)
  const [activeSectionId, setActiveSectionId] = useState(null)
  const [activeGroup, setActiveGroup] = useState(null)
  const scrollToWordRef = useRef(null)
  const [wordMoveOpen, setWordMoveOpen] = useState(false)
  const [wordMoveError, setWordMoveError] = useState("")
  const scrollToActiveSectionRef = useRef(false)
  const [moveError, setMoveError] = useState("")
  const scrollToActiveRef = useRef(false)

  // ── Ширина колонок ──
  const pathname = usePathname()
  const widthKey = `rwords-colw:${pathname}:${columns.map((c) => c.accessor).join(",")}`
  const [colWidths, setColWidths] = useState({})
  const resizeRef = useRef(null)

  useEffect(() => {
    try {
      setColWidths(JSON.parse(localStorage.getItem(widthKey)) || {})
    } catch {
      setColWidths({})
    }
  }, [widthKey])

  const startResize = (e, accessor) => {
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const widths = {}
    e.currentTarget
      .closest("tr")
      .querySelectorAll("th[data-col]")
      .forEach((th) => (widths[th.dataset.col] = th.offsetWidth))
    resizeRef.current = { accessor, x: e.clientX, widths, next: null }
  }

  const moveResize = (e) => {
    const r = resizeRef.current
    if (!r || e.clientX === r.x) return
    const width = Math.max(40, r.widths[r.accessor] + e.clientX - r.x)
    r.next = { ...r.widths, [r.accessor]: width }
    setColWidths(r.next)
  }

  const endResize = () => {
    const next = resizeRef.current?.next
    resizeRef.current = null
    if (!next) return
    try {
      localStorage.setItem(widthKey, JSON.stringify(next))
    } catch {}
  }

  const resetWidths = () => {
    setColWidths({})
    try {
      localStorage.removeItem(widthKey)
    } catch {}
  }

  const isOwnerOrAdmin = (w) =>
    user &&
    !(notesMode && w.origin === "app") &&
    ((!notesMode && user.role === "admin") || String(user.id) === String(w.user_id))

  useEffect(() => {
    if (wordMoveOpen && selectedIds.length !== 1) setWordMoveOpen(false)
  }, [selectedIds, wordMoveOpen])

  useEffect(() => {
    if (!wordMoveOpen && !menuModal) return
    const onDown = (e) => {
      if (e.target.closest("[data-keep-open]")) return
      setWordMoveOpen(false)
      setMenuModal(null)
    }
    document.addEventListener("mousedown", onDown)
    return () => document.removeEventListener("mousedown", onDown)
  }, [wordMoveOpen, menuModal])

  useEffect(() => {
    setTData(data || [])
    setLevel1(dataLevel1 || [])
    setLevel2(dataLevel2 || [])
  }, [data, dataLevel2, dataLevel1])

  useEffect(() => {
    if (!scrollToActiveRef.current || activeTopicId == null) return
    scrollToActiveRef.current = false
    const row = tableContainerRef.current?.querySelector(`tr[data-topic-id="${activeTopicId}"]`)
    if (row) row.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [level1])

  useEffect(() => {
    if (!scrollToActiveSectionRef.current || activeSectionId == null) return
    scrollToActiveSectionRef.current = false
    const row = tableContainerRef.current?.querySelector(`tr[data-section-id="${activeSectionId}"]`)
    if (row) row.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [level2])

  useEffect(() => {
    if (scrollToWordRef.current == null) return
    const id = scrollToWordRef.current
    scrollToWordRef.current = null
    const row = tableContainerRef.current?.querySelector(`tr[data-id="${id}"]`)
    if (row) row.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [tData])

  useEffect(() => {
    if (actionsOk) {
      clearSelection()
      setActionsOk(false)
    }
  }, [actionsOk])

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 8000)
      return () => clearTimeout(timer)
    }
  }, [message])

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (isOrderChanged) {
        e.preventDefault()
        e.returnValue = ""
      }
    }
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => window.removeEventListener("beforeunload", handleBeforeUnload)
  }, [isOrderChanged])

  // ── Helpers ───────────────────────────────────────────────────────────────
  const isSelected = (id) => selectedIds.includes(id)
  const clearHighlights = () => {
    setActiveTopicId(null)
    setActiveSectionId(null)
    setActiveGroup(null)
  }
  const toggleSelect = (id) => {
    clearHighlights()
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }
  const selectAll = () => {
    setSelectedIds(tData.map((w) => w.id))
    setSelectedLevel1(level1.map((w) => w.id))
  }
  const clearSelection = () => {
    setSelectedIds([])
    setSelectedLevel1([])
  }

  const toggleSelectTopic = (id) => {
    clearHighlights()
    setSelectedLevel1((prev) => {
      if (prev.includes(id)) {
        const topicWordIds = tData.filter((w) => w[level1Id] === id).map((w) => w.id)
        setSelectedIds((prevIds) => prevIds.filter((wid) => !topicWordIds.includes(wid)))
        return prev.filter((x) => x !== id)
      } else {
        const topicWordIds = tData.filter((w) => w[level1Id] === id).map((w) => w.id)
        setSelectedIds((prevIds) => {
          const newIds = [...prevIds]
          for (const tid of topicWordIds) {
            if (!newIds.includes(tid)) newIds.push(tid)
          }
          return newIds
        })
        return [...prev, id]
      }
    })
  }

  const toggleSelectSection = (sectionId) => {
    clearHighlights()
    const sectionTopics = level1.filter((t) => t[level2Id] === sectionId)
    const sectionTopicIds = sectionTopics.map((t) => t.id)
    const sectionWordIds = tData.filter((w) => sectionTopicIds.includes(w[level1Id])).map((w) => w.id)

    setSelectedLevel2((prev) => {
      if (prev.includes(sectionId)) {
        setSelectedLevel1((pl1) => pl1.filter((id) => !sectionTopicIds.includes(id)))
        setSelectedIds((pids) => pids.filter((id) => !sectionWordIds.includes(id)))
        return prev.filter((x) => x !== sectionId)
      } else {
        setSelectedLevel1((pl1) => {
          const n = [...pl1]
          for (const id of sectionTopicIds) {
            if (!n.includes(id)) n.push(id)
          }
          return n
        })
        setSelectedIds((pids) => {
          const n = [...pids]
          for (const id of sectionWordIds) {
            if (!n.includes(id)) n.push(id)
          }
          return n
        })
        return [...prev, sectionId]
      }
    })
  }

  const countSelectedTopicsInSection = (sectionId) => {
    const sectionTopicIds = level1.filter((t) => t[level2Id] === sectionId).map((t) => t.id)
    return sectionTopicIds.filter((id) => selectedLevel1.includes(id)).length
  }

  const toggleLevel2 = (id) =>
    setOpenLevel2((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  const toggleLevel1 = (id) =>
    setOpenLevel1((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))

  const scrollRowIntoView = (rowIndex) => {
    const container = document.querySelector(".table-container")
    if (!container) return
    const rows = container.querySelectorAll("tbody tr")
    if (!rows[rowIndex]) return
    const row = rows[rowIndex]
    const containerTop = container.scrollTop
    const containerBottom = containerTop + container.clientHeight
    const rowTop = row.offsetTop
    const rowBottom = rowTop + row.offsetHeight
    if (rowTop < containerTop) container.scrollTop = rowTop
    else if (rowBottom > containerBottom) container.scrollTop = rowBottom - container.clientHeight
  }

  // ── Переміщення слова ─────────────────────────────────────────────────────
  const keyOf = (w) => w.group_key || String(w.id)

  const getWordMoveInfo = (word) => {
    const topicWords = tData
      .filter((w) => w[level1Id] === word[level1Id])
      .sort((a, b) => (a.pn ?? 0) - (b.pn ?? 0) || a.id - b.id)
    const groups = [...new Set(topicWords.map(keyOf))]
    const idx = groups.indexOf(keyOf(word))
    return { topicWords, groups, idx }
  }

  const moveWord = async (dir) => {
    if (!onSavePn || selectedIds.length !== 1) return
    const word = tData.find((w) => w.id === selectedIds[0])
    if (!word) return
    setWordMoveError("")
    const { topicWords, groups, idx } = getWordMoveInfo(word)
    const j = idx + dir
    if (idx < 0 || j < 0 || j >= groups.length) return

    const ng = [...groups]
    ;[ng[idx], ng[j]] = [ng[j], ng[idx]]

    const byKey = new Map()
    for (const w of topicWords) {
      const k = keyOf(w)
      if (!byKey.has(k)) byKey.set(k, [])
      byKey.get(k).push(w)
    }

    let pn = 1
    const newPn = new Map()
    const changed = []
    for (const k of ng) {
      for (const w of byKey.get(k)) {
        newPn.set(w.id, pn)
        if (w.pn !== pn) changed.push({ id: w.id, pn })
        pn++
      }
    }

    const prev = tData
    const next = tData
      .map((w) => (newPn.has(w.id) ? { ...w, pn: newPn.get(w.id) } : w))
      .sort((a, b) => (a.pn ?? 0) - (b.pn ?? 0) || a.id - b.id)

    setTData(next)
    setActiveGroup({ topicId: word[level1Id], key: keyOf(word) })
    scrollToWordRef.current = word.id
    try {
      await onSavePn(changed)
    } catch (e) {
      scrollToWordRef.current = null
      setTData(prev)
      setWordMoveError("Помилка збереження порядку: " + (e.message || ""))
    }
  }

  // ── Переміщення теми ──────────────────────────────────────────────────────
  const menuSiblings =
    menuModal?.type === "topic"
      ? level1.filter((t) => t[level2Id] === menuModal.item[level2Id])
      : menuModal?.type === "section"
        ? level2
        : []
  const menuIdx = menuSiblings.findIndex((t) => t.id === menuModal?.item.id)

  const hasTranslationCol = columns.some((c) => c.accessor === "translation")
  const menuStats = (() => {
    if (!menuModal) return null
    const isNotFilled = (w) => !w.word?.trim() || !w.translation?.trim()
    const label = hasTranslationCol ? "Слів" : notesMode ? "Нотаток" : "Записів"
    if (menuModal.type === "topic") {
      const words = tData.filter((w) => w[level1Id] === menuModal.item.id)
      return {
        topics: null,
        selectedTopics: 0,
        label,
        total: words.length,
        selected: words.filter((w) => selectedIds.includes(w.id)).length,
        notFilled: hasTranslationCol ? words.filter(isNotFilled).length : 0,
      }
    }
    const topics = level1.filter((t) => t[level2Id] === menuModal.item.id)
    const topicIds = new Set(topics.map((t) => t.id))
    const words = tData.filter((w) => topicIds.has(w[level1Id]))
    return {
      topics: topics.length,
      selectedTopics: topics.filter((t) => tData.some((w) => w[level1Id] === t.id && selectedIds.includes(w.id)))
        .length,
      label,
      total: words.length,
      selected: words.filter((w) => selectedIds.includes(w.id)).length,
      notFilled: hasTranslationCol ? words.filter(isNotFilled).length : 0,
    }
  })()

  const moveTopic = async (topic, dir) => {
    if (!onMoveTopic) return
    const siblings = level1.filter((t) => t[level2Id] === topic[level2Id])
    const i = siblings.findIndex((t) => t.id === topic.id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= siblings.length) return
    const arr = [...siblings]
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
    setMoveError("")
    setActiveTopicId(topic.id)
    scrollToActiveRef.current = true
    try {
      await onMoveTopic(arr.map((t, k) => ({ id: t.id, pn: k + 1 })))
    } catch (e) {
      scrollToActiveRef.current = false
      setMoveError(e.message || "Помилка збереження порядку")
    }
  }

  const moveSection = async (section, dir) => {
    if (!onMoveSection) return
    const i = level2.findIndex((s) => s.id === section.id)
    const j = i + dir
    if (i < 0 || j < 0 || j >= level2.length) return
    const arr = [...level2]
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
    setMoveError("")
    setActiveSectionId(section.id)
    scrollToActiveSectionRef.current = true
    try {
      await onMoveSection(arr.map((s, k) => ({ id: s.id, pn: k + 1 })))
    } catch (e) {
      scrollToActiveSectionRef.current = false
      setMoveError(e.message || "Помилка збереження порядку")
    }
  }

  // ── Рендер групи level1 ───────────────────────────────────────────────────
  const renderTopic = (topic, topicWords) => {
    const topicWordIds = topicWords.map((w) => w.id)
    const selectedCount = topicWordIds.filter((id) => selectedIds.includes(id)).length
    const topicSelected = selectedCount === topicWords.length && topicWords.length > 0

    return (
      <React.Fragment key={topic.id}>
        <tr
          data-topic-id={topic.id}
          onClick={() => {
            onTopicClick?.(topic)
            toggleLevel1(topic.id)
          }}
          className={[
            "cursor-pointer border-b border-tabThBorder dark:border-tabThBorderD transition-colors",
            topicSelected
              ? "bg-tabTr1BgSel dark:bg-tabTr1BgSelD hover:bg-tabTr1BgSelHov dark:hover:bg-tabTr1BgSelHovD"
              : "bg-tabTr1Bg dark:bg-tabTr1BgD hover:bg-tabTr1BgHov dark:hover:bg-tabTr1BgHovD",
            "text-tabTr1On dark:text-tabTr1OnD",
            activeTopicId === topic.id ? "outline outline-2 outline-levelHover outline-offset-[-2px]" : "",
          ].join(" ")}
        >
          <td colSpan={columns.length + 2} className="py-2.5 px-3">
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setWordMoveOpen(false)
                  onTopicClick?.(topic)
                  setActiveTopicId(topic.id)
                  setActiveSectionId(null)
                  setMoveError("")
                  setMenuModal({ type: "topic", item: topic })
                }}
                className="p-1 rounded hover:bg-tabTr1BgHov dark:hover:bg-tabTr1BgHovD text-tabTr1On dark:text-tabTr1OnD"
                title="Дії з темою"
              >
                <MoreHorizontal size={19} />
              </button>

              {topicWords.length > 0 ? (
                openLevel1.includes(topic.id) ? (
                  <ChevronDown size={17} className="text-levelHover" />
                ) : (
                  <ChevronRight size={17} className="text-levelHover" />
                )
              ) : (
                <span className="w-[17px]" />
              )}

              <input
                type="checkbox"
                checked={topicSelected}
                ref={(el) => {
                  if (el) el.indeterminate = selectedCount > 0 && selectedCount < topicWords.length
                }}
                onClick={(e) => e.stopPropagation()}
                onChange={() => toggleSelectTopic(topic.id)}
                className="h-4 w-4 accent-levelHover cursor-pointer"
                title="Виділити всі записи теми"
              />

              {notesMode && onToggleFlag && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleFlag(topic)
                  }}
                  disabled={topic.origin === "app"}
                  className="p-0.5 rounded hover:bg-tabTr1BgHov dark:hover:bg-tabTr1BgHovD disabled:cursor-default disabled:hover:bg-transparent"
                  title={
                    topic.origin === "app"
                      ? "Із застосунку, лише для читання"
                      : topic.flag
                        ? "Зняти позначку"
                        : "Позначити"
                  }
                  aria-label={topic.flag ? "Зняти позначку" : "Позначити"}
                >
                  {topic.flag ? (
                    <Star size={14} className="text-h2On dark:text-h2OnD fill-current" />
                  ) : (
                    <Star size={14} className="text-tabTr1On/30 dark:text-tabTr1OnD/30" />
                  )}
                </button>
              )}

              {notesMode && topic.origin === "app" && (
                <span className="shrink-0 opacity-70" title={originInfo(topic)}>
                  <Smartphone size={14} />
                </span>
              )}

              {!notesMode && <LinkIcon link={topic.link} />}

              <span className="min-w-0 flex flex-col">
                <span className="font-semibold text-sm">
                  {notesMode && `${level1Head}: `}
                  {topic.name}
                </span>
                {notesMode && topic.comment && (
                  <span className="text-xs opacity-70 truncate">Комент: {topic.comment}</span>
                )}
              </span>
            </div>
          </td>
        </tr>

        {openLevel1.includes(topic.id) &&
          topicWords.length > 0 &&
          topicWords.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              columns={columns}
              isSelected={isSelected}
              toggleSelect={toggleSelect}
              showOwnerMark={showOwnerMark}
              user={user}
              setViewModal={setViewModal}
              isActive={!!activeGroup && activeGroup.topicId === item[level1Id] && activeGroup.key === keyOf(item)}
            />
          ))}
      </React.Fragment>
    )
  }

  const totalWidth = columns.reduce((sum, col) => sum + (colWidths[col.accessor] ?? col.width), 0)
  const isResized = Object.keys(colWidths).length > 0

  const getSelectedOrdered = () => {
    const sel = new Set(selectedIds)
    const result = []
    const pushTopic = (topic) => {
      tData
        .filter((w) => w[level1Id] === topic.id && sel.has(w.id))
        .sort((a, b) => (a.pn ?? 0) - (b.pn ?? 0))
        .forEach((w) => result.push(w))
    }
    if (level2?.length) {
      level2.forEach((sec) => level1.filter((t) => t[level2Id] === sec.id).forEach(pushTopic))
    } else if (level1?.length) {
      level1.forEach(pushTopic)
    } else {
      tData.filter((w) => sel.has(w.id)).forEach((w) => result.push(w))
    }
    return result
  }

  // ── JSX ───────────────────────────────────────────────────────────────────
  return (
    <main className="p-1 max-w-7xl mx-auto text-pOn dark:text-pOnD">
      <div className="flex items-center justify-center gap-3 mb-5">
        <h1 className="text-hOn dark:text-hOnD font-heading text-xl sm:text-2xl font-bold">{title}</h1>
        {helpUrl && (
          <button
            type="button"
            onClick={() => window.open(helpUrl, "_blank", "noopener")}
            title="Довідка"
            className="w-8 h-8 rounded-full bg-kBg dark:bg-k1Bg text-kOn dark:text-k1On hover:bg-hBgHov dark:hover:bg-hBgHovD flex items-center justify-center"
          >
            <CircleHelp size={19} />
          </button>
        )}
      </div>

      {/* Кнопки дій */}
      <div className="flex flex-wrap gap-1 sm:gap-2 items-center text-xs sm:text-sm lg:text-sm mb-3 font-body">
        {user && selectedIds.length === 0 && (
          <>
            {onAdd && (
              <button onClick={onAdd} className={primaryButton}>
                <>
                  <Plus size={16} /> Додати
                </>
              </button>
            )}
            {onClickCsv && (
              <button onClick={onClickCsv} className={primaryButton} disabled={isPending}>
                <>
                  <Upload size={16} /> Імпорт CSV
                </>
              </button>
            )}
            {onImportText && (
              <button onClick={onImportText} className={primaryButton}>
                <>
                  <FileText size={16} /> Імпорт тексту
                </>
              </button>
            )}
          </>
        )}

        {selectedIds.length === 1 &&
          (() => {
            const selectedWord = tData.find((w) => w.id === selectedIds[0])
            const isOwner = isOwnerOrAdmin(selectedWord)
            return (
              <>
                {isOwner && onEdit && (
                  <button
                    onClick={() => {
                      const word = tData.find((w) => w.id === selectedIds[0])
                      if (word) onEdit(word)
                    }}
                    className={primaryButton}
                  >
                    <>
                      <Pencil size={16} /> Редагувати
                    </>
                  </button>
                )}
                {isOwner && onDelete && (
                  <button
                    onClick={() => {
                      const words = tData.filter((w) => selectedIds.includes(w.id))
                      if (words.length > 0) onDelete(words)
                    }}
                    className={primaryButton}
                  >
                    <>
                      <Trash2 size={16} /> Видалити
                    </>
                  </button>
                )}
                {onSavePn && (
                  <button
                    onClick={() => {
                      const w = tData.find((x) => x.id === selectedIds[0])
                      if (!w) return
                      setActiveGroup({ topicId: w[level1Id], key: keyOf(w) })
                      setWordMoveError("")
                      setMenuModal(null)
                      setWordMoveOpen(true)
                    }}
                    className={primaryButton}
                  >
                    <>
                      <ArrowUpDown size={16} /> Перемістити
                    </>
                  </button>
                )}
              </>
            )
          })()}

        {onDelete &&
          selectedIds.length > 1 &&
          (() => {
            const deletable = tData.filter((w) => selectedIds.includes(w.id) && isOwnerOrAdmin(w))
            if (deletable.length === 0) return null
            return (
              <button onClick={() => onDelete(deletable)} className={primaryButton}>
                🗑️ Видалити ({deletable.length})
              </button>
            )
          })()}

        {onThemeDownload && selectedIds.length > 0 && (
          <button
            onClick={() => {
              const words = tData.filter((w) => selectedIds.includes(w.id))
              onThemeDownload(words)
            }}
            className={primaryButton}
          >
            <>
              <Download size={16} /> Експорт у застосунок
            </>
          </button>
        )}

        {onExport && selectedIds.length > 0 && (
          <button onClick={() => onExport(tData.filter((w) => selectedIds.includes(w.id)))} className={primaryButton}>
            <>
              <Download size={16} /> Експорт CSV
            </>
          </button>
        )}

        {onPlay && selectedIds.length > 0 && (
          <button onClick={() => onPlay(getSelectedOrdered())} className={primaryButton}>
            <>
              <Play size={16} /> Слухати
            </>
          </button>
        )}

        {onTranslate && (
          <button
            onClick={() => {
              if (translate) {
                onTranslate("stop")
              } else if (selectedIds.length > 0) {
                onTranslate(tData.filter((w) => selectedIds.includes(w.id)))
              } else {
                onTranslate(tData)
              }
            }}
            className={primaryButton}
          >
            {translate ? (
              <>
                <X size={16} /> Зупинити переклад
              </>
            ) : selectedIds.length > 0 ? (
              <>
                <Languages size={16} /> Перекласти виділені
              </>
            ) : (
              <>
                <Languages size={16} /> Перекласти всі
              </>
            )}
          </button>
        )}
      </div>

      {/* Повідомлення */}
      {isPending && (
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-5 h-5 border-2 border-infoMsg dark:border-infoMsgD border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-infoMsg dark:text-infoMsgD">Імпортую...</span>
        </div>
      )}

      {message && (
        <div
          className={`mb-3 px-4 py-2 rounded-lg text-sm font-medium text-center shadow border ${
            message.includes("Помилка")
              ? "bg-errorMsg/10 text-errorMsg dark:text-errorMsgD border-errorMsg"
              : "bg-kBg dark:bg-k1Bg text-kOn dark:text-k1On border-kBor dark:border-k1Bor"
          }`}
          role="alert"
        >
          {message}
        </div>
      )}

      {/* Рядок статистики */}
      <div className="flex gap-1 sm:gap-2 items-center text-xs sm:text-sm lg:text-sm mb-2 font-body">
        <span className="text-pOn dark:text-pOnD">📄Всього зап: {tData.length}</span>
        {selectedIds.length > 0 && (
          <span className="text-infoMsg dark:text-infoMsgD">Виділено Слів: {selectedIds.length}</span>
        )}
        {selectedLevel1.length > 0 && (
          <span className="text-infoMsg dark:text-infoMsgD">Тем: {selectedLevel1.length}</span>
        )}
        {selectedLevel2.length > 0 && (
          <span className="text-infoMsg dark:text-infoMsgD">Секцій: {selectedLevel2.length}</span>
        )}
      </div>

      {/* Таблиця */}
      <div
        ref={tableContainerRef}
        className="overflow-x-auto max-h-[max(250px,calc(100dvh-260px))] overflow-auto border border-tabThBorder dark:border-tabThBorderD rounded-lg shadow-sm isolate"
      >
        <table
          style={{
            minWidth: totalWidth,
            width: isResized ? totalWidth + 70 : "100%",
            tableLayout: "fixed",
          }}
          className="border-collapse text-sm font-sans"
        >
          <thead className="bg-tabThBg dark:bg-tabThBgD text-tabThOn dark:text-tabThOnD sticky top-0 z-10 shadow-sm">
            <tr className="bg-tabThBg dark:bg-tabThBgD hover:brightness-95 dark:hover:brightness-110 cursor-pointer transition-colors">
              {showOwnerMark && (
                <th
                  className="w-10 border border-tabThBorder dark:border-tabThBorderD p-2 text-center"
                  title="Виділити всі / зняти всі"
                >
                  <input
                    type="checkbox"
                    checked={tData.length > 0 && selectedIds.length === tData.length}
                    ref={(el) => {
                      if (el) el.indeterminate = selectedIds.length > 0 && selectedIds.length < tData.length
                    }}
                    onChange={() => (selectedIds.length === tData.length ? clearSelection() : selectAll())}
                    className="h-4 w-4 accent-levelHover cursor-pointer"
                  />
                </th>
              )}
              {showOwnerMark && (
                <th className="w-[30px] border border-tabThBorder dark:border-tabThBorderD p-1 ">
                  <UserRound size={16} />
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.accessor}
                  data-col={col.accessor}
                  style={{ width: colWidths[col.accessor] ?? col.width }}
                  title={col.hint}
                  className="relative border border-tabThBorder dark:border-tabThBorderD p-2.5 font-bold text-center"
                >
                  {col.label}
                  <span
                    onPointerDown={(e) => startResize(e, col.accessor)}
                    onPointerMove={moveResize}
                    onPointerUp={endResize}
                    onPointerCancel={endResize}
                    onDoubleClick={resetWidths}
                    onClick={(e) => e.stopPropagation()}
                    title="Тягніть, щоб змінити ширину. Подвійний клік скидає"
                    className="absolute right-0 top-0 h-full w-3 cursor-col-resize touch-none select-none border-r-4 border-tabThBorder dark:border-tabThBorderD hover:bg-levelHover/40"
                  />
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {/* level2 + level1 */}
            {level2?.length > 0 &&
              level2.map((section) => {
                const sectionLevel1 = level1?.filter((t) => t[level2Id] === section.id) || []
                return (
                  <React.Fragment key={section.id}>
                    <tr
                      data-section-id={section.id}
                      onClick={() => toggleLevel2(section.id)}
                      className={[
                        "bg-tabTr2Bg dark:bg-tabTr2BgD cursor-pointer hover:bg-tabTr2BgHov dark:hover:bg-tabTr2BgHovD transition-colors",
                        activeSectionId === section.id
                          ? "outline outline-2 outline-levelHover outline-offset-[-2px]"
                          : "",
                      ].join(" ")}
                    >
                      <td
                        colSpan={showOwnerMark ? columns.length + 2 : columns.length}
                        className="text-tabTr2On dark:text-tabTr2OnD hover:text-tabTr2OnHov dark:hover:text-tabTr2OnHovD p-2 font-bold"
                      >
                        <div className="flex items-center gap-2" style={{ userSelect: "none" }}>
                          <span
                            onClick={(e) => {
                              e.stopPropagation()
                              setWordMoveOpen(false)
                              setActiveSectionId(section.id)
                              setActiveTopicId(null)
                              setMoveError("")
                              setMenuModal({ type: "section", item: section })
                            }}
                            className="cursor-pointer text-lg"
                            title="Дії з секціями"
                          >
                            {onAddSection || onEditSection || onDeleteSections || onMoveSection ? (
                              <MoreHorizontal size={19} />
                            ) : (
                              ""
                            )}
                          </span>

                          <span className={notesMode ? "" : "hidden"}>
                            {sectionLevel1.length > 0 ? (
                              openLevel2.includes(section.id) ? (
                                <ChevronDown size={18} />
                              ) : (
                                <ChevronRight size={18} />
                              )
                            ) : (
                              <span className="w-[18px]" />
                            )}
                          </span>

                          <span
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleSelectSection(section.id)
                            }}
                            title="Виділити всі теми секції"
                          >
                            {sectionLevel1.length > 0 ? (
                              selectedLevel2.includes(section.id) ? (
                                <CheckSquare size={17} />
                              ) : countSelectedTopicsInSection(section.id) > 0 ? (
                                <Minus size={17} />
                              ) : (
                                <Square size={17} />
                              )
                            ) : null}
                          </span>

                          {notesMode &&
                            (() => {
                              const n = sectionLevel1.filter((t) => t.flag).length
                              return n > 0 ? (
                                <span
                                  className="inline-flex items-center gap-0.5 text-xs font-bold"
                                  title="Тем зі зіркою"
                                >
                                  <Star size={14} className="text-h2On dark:text-h2OnD fill-current" />
                                  {n > 1 ? n : ""}
                                </span>
                              ) : null
                            })()}
                          {section.is_private && <span title="Приватна">🔒</span>}
                          {!notesMode && (
                            <>
                              <LinkIcon link={section.link} />
                              {openLevel2.includes(section.id) ? <FolderOpen size={18} /> : <Folder size={18} />}
                            </>
                          )}
                          <span>
                            {notesMode && `${level2Head}: `}
                            {section.name}
                          </span>
                        </div>
                      </td>
                    </tr>

                    {openLevel2.includes(section.id) &&
                      sectionLevel1.map((topic) => {
                        const topicWords = tData.filter((w) => w[level1Id] === topic.id)
                        return renderTopic(topic, topicWords)
                      })}
                  </React.Fragment>
                )
              })}

            {/* тільки level1 */}
            {(!level2 || level2.length === 0) &&
              level1?.length > 0 &&
              level1.map((topic) => renderTopic(topic, tData?.filter((w) => w[level1Id] === topic.id) || []))}

            {/* плоска таблиця */}
            {(!level2 || level2.length === 0) &&
              (!level1 || level1.length === 0) &&
              data.map((item) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  columns={columns}
                  isSelected={isSelected}
                  toggleSelect={toggleSelect}
                  showOwnerMark={showOwnerMark}
                  user={user}
                  setViewModal={setViewModal}
                />
              ))}
          </tbody>
        </table>
      </div>

      <MenuModal
        menuModal={menuModal}
        onClose={() => setMenuModal(null)}
        level1Head={level1Head}
        level2Head={level2Head}
        user={user}
        onMoveUp={
          !user || !menuModal
            ? null
            : menuModal.type === "topic" && onMoveTopic
              ? () => moveTopic(menuModal.item, -1)
              : menuModal.type === "section" && onMoveSection
                ? () => moveSection(menuModal.item, -1)
                : null
        }
        onMoveDown={
          !user || !menuModal
            ? null
            : menuModal.type === "topic" && onMoveTopic
              ? () => moveTopic(menuModal.item, 1)
              : menuModal.type === "section" && onMoveSection
                ? () => moveSection(menuModal.item, 1)
                : null
        }
        positionText={menuModal && menuIdx >= 0 ? `Позиція ${menuIdx + 1} з ${menuSiblings.length}` : ""}
        moveError={moveError}
        notesMode={notesMode}
        canMoveUp={menuIdx > 0}
        canMoveDown={menuIdx >= 0 && menuIdx < menuSiblings.length - 1}
        onAdd={
          menuModal
            ? menuModal.type === "section"
              ? onAddSection
                ? () => onAddSection()
                : null
              : onAddTopic
                ? () => onAddTopic({ section_id: menuModal.item.id })
                : null
            : null
        }
        onEdit={
          menuModal
            ? menuModal.type === "section"
              ? onEditSection
                ? () => onEditSection(menuModal.item)
                : null
              : onEditTopic
                ? () => onEditTopic(menuModal.item)
                : null
            : null
        }
        onDelete={
          menuModal
            ? menuModal.type === "section"
              ? onDeleteSections
                ? () => onDeleteSections([menuModal.item])
                : null
              : onDeleteTopics
                ? () => onDeleteTopics([menuModal.item])
                : null
            : null
        }
        stats={menuStats}
      />

      {wordMoveOpen &&
        (() => {
          const mw = selectedIds.length === 1 ? tData.find((w) => w.id === selectedIds[0]) : null
          if (!mw) return null
          const { groups, idx } = getWordMoveInfo(mw)
          return (
            <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center pointer-events-none">
              <div
                data-keep-open="1"
                className={`${modalSurface} pointer-events-auto rounded-t-xl shadow-2xl border-t-2 border-levelHover p-4 w-full max-w-md flex flex-col gap-2`}
              >
                <p className="font-semibold text-sm text-center truncate">{mw.word || mw.translation || mw.text}</p>
                <p className="text-center text-xs opacity-70">
                  Позиція {idx + 1} з {groups.length}
                </p>
                {wordMoveError && (
                  <p className="text-center text-xs text-errorMsg dark:text-errorMsgD">{wordMoveError}</p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => moveWord(-1)}
                    disabled={idx <= 0}
                    className={`${secondaryButton} flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed`}
                  >
                    <>
                      <ArrowUp size={16} /> Вище
                    </>
                  </button>
                  <button
                    onClick={() => moveWord(1)}
                    disabled={idx < 0 || idx >= groups.length - 1}
                    className={`${secondaryButton} flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed`}
                  >
                    <>
                      <ArrowDown size={16} /> Нижче
                    </>
                  </button>
                </div>
                <button
                  onClick={() => setWordMoveOpen(false)}
                  className="px-4 py-2 rounded-lg border border-kBor dark:border-hBorderD text-sm hover:bg-hBgHov dark:hover:bg-hBgHovD"
                >
                  Закрити
                </button>
              </div>
            </div>
          )
        })()}

      <ViewModal viewModal={viewModal} onClose={() => setViewModal(null)} />
    </main>
  )
}
