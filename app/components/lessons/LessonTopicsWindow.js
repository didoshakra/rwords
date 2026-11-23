// app/components/lessons/LessonTopicsWindow.js
// Вікно тем уроку (лише для читання): теми в порядку уроку, їхні слова, кнопка "Слухати".
"use client"

import React, { useEffect, useMemo, useState } from "react"
import { getWords } from "@/app/actions/words/wordActions"
import TableView from "@/app/components/tables/TableView"
import StudyPlayer from "@/app/components/study/StudyPlayer"

const columns = [
  { label: "Слова", accessor: "word", type: "text", width: 400 },
  { label: "Переклад", accessor: "translation", type: "text", width: 400 },
]

export default function LessonTopicsWindow({ lesson, topics, canEdit, onChangeTopics, onClose }) {
  const [words, setWords] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState("")
  const [actionsOk, setActionsOk] = useState(false)
  const [playList, setPlayList] = useState(null)

  useEffect(() => {
    let alive = true
    getWords()
      .then((w) => {
        if (alive) {
          setWords(w)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (alive) {
          setMessage("Помилка: " + err.message)
          setLoading(false)
        }
      })
    return () => {
      alive = false
    }
  }, [])

  // Слова лише з тем уроку, у межах теми за pn
  const lessonWords = useMemo(() => {
    const ids = new Set(topics.map((t) => t.id))
    return words.filter((w) => ids.has(w.topic_id)).sort((a, b) => (a.pn ?? 0) - (b.pn ?? 0) || a.id - b.id)
  }, [words, topics])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div
        className="bg-white text-gray-900 rounded-xl p-4 w-full max-w-6xl max-h-[94vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <h2 className="text-lg font-semibold flex-1 min-w-[10rem]">{lesson.title}</h2>
          {canEdit && (
            <button
              type="button"
              onClick={onChangeTopics}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium"
            >
              📚 Змінити теми
            </button>
          )}
          <button type="button" onClick={onClose} className="border px-4 py-2 rounded">
            Закрити
          </button>
        </div>
        {lesson.description && <p className="text-sm opacity-80 mb-2 whitespace-pre-wrap">{lesson.description}</p>}

        {loading ? (
          <p className="text-sm opacity-70 py-4">Завантаження...</p>
        ) : topics.length === 0 ? (
          <p className="text-sm opacity-70 py-4">Поки порожньо</p>
        ) : (
          <TableView
            data={lessonWords}
            dataLevel1={topics}
            level1Id="topic_id"
            level1Head="Тема"
            columns={columns}
            title="Теми уроку"
            onPlay={(ws) => (ws.length ? setPlayList(ws) : setMessage("Нічого не вибрано"))}
            message={message}
            setMessage={setMessage}
            actionsOk={actionsOk}
            setActionsOk={setActionsOk}
          />
        )}
      </div>

      {playList && (
        <StudyPlayer
          words={playList}
          topicNameById={Object.fromEntries(topics.map((t) => [t.id, t.name]))}
          onClose={() => setPlayList(null)}
        />
      )}
    </div>
  )
}
