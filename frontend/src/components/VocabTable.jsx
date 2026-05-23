import { useState } from 'react'

function speak(word) {
  const u = new SpeechSynthesisUtterance(word)
  u.lang = 'en-US'
  u.rate = 0.9
  speechSynthesis.cancel()
  speechSynthesis.speak(u)
}

export default function VocabTable({ unitId, vocabulary, keyPhrases }) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const markWord = async (word, mastered) => {
    await fetch('/api/vocab/master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unit_id: unitId, word, mastered })
    })
  }

  let filtered = vocabulary
  if (filter === 'mastered') filtered = vocabulary.filter(v => v.mastered)
  else if (filter === 'unmastered') filtered = vocabulary.filter(v => !v.mastered)
  if (search) {
    filtered = filtered.filter(v =>
      v.word.toLowerCase().includes(search.toLowerCase()) ||
      v.chinese.includes(search)
    )
  }

  const masteredCount = vocabulary.filter(v => v.mastered).length

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-success/5 to-success/10 rounded-xl p-5 border border-success/20">
        <h2 className="text-lg font-bold text-gray-800 mb-1">词汇进度</h2>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-success rounded-full transition-all"
                style={{ width: `${masteredCount / vocabulary.length * 100}%` }}
              />
            </div>
          </div>
          <span className="text-sm font-semibold text-success">
            {masteredCount}/{vocabulary.length} 已掌握
          </span>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="搜单词或中文..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary"
        />
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
        >
          <option value="all">全部</option>
          <option value="mastered">已掌握</option>
          <option value="unmastered">未掌握</option>
        </select>
      </div>

      <div className="space-y-2">
        {filtered.map((v, i) => (
          <div
            key={i}
            className={`flex items-center gap-4 px-4 py-3 rounded-lg border ${
              v.mastered ? 'bg-success-light/30 border-success/20' : 'bg-card border-gray-100'
            }`}
          >
            <button
              onClick={() => markWord(v.word, !v.mastered)}
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                v.mastered
                  ? 'bg-success border-success text-white'
                  : 'border-gray-300 text-transparent hover:border-primary'
              }`}
            >
              ✓
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-800">{v.word}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); speak(v.word) }}
                  className="text-primary hover:text-primary-dark transition-colors"
                  title="朗读"
                >
                  🔊
                </button>
                {v.phonetic && (
                  <span className="text-xs text-gray-400 font-mono">{v.phonetic}</span>
                )}
                <span className="text-xs text-gray-400">{v.pos}</span>
              </div>
              <div className="text-sm text-gray-500">{v.chinese}</div>
            </div>
            {v.example && (
              <div className="text-xs text-gray-400 max-w-40 truncate hidden md:block">
                {v.example}
              </div>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-8 text-gray-400">没有匹配的词汇</div>
      )}

      {keyPhrases && keyPhrases.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-700 mb-3">重点短语</h3>
          <div className="space-y-2">
            {keyPhrases.map((p, i) => (
              <div key={i} className="bg-warning-light/40 rounded-lg px-4 py-3 border border-warning/20">
                <div className="font-bold text-gray-800 mb-1">{p.phrase}</div>
                <div className="text-sm text-gray-500 mb-1">{p.chinese}</div>
                <div className="text-sm text-gray-400 italic">{p.example}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}