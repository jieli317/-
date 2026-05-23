import { useState, useEffect, useCallback, useRef } from 'react'

function speak(word) {
  const u = new SpeechSynthesisUtterance(word)
  u.lang = 'en-US'
  u.rate = 0.9
  speechSynthesis.cancel()
  speechSynthesis.speak(u)
}

export default function FlashCard({ unitId, vocabulary }) {
  const [queue, setQueue] = useState([...vocabulary])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [roundCount, setRoundCount] = useState(1)
  const [completed, setCompleted] = useState(false)
  const [unknownCount, setUnknownCount] = useState({})
  const cardRef = useRef(null)

  const current = queue[currentIndex]
  const totalOriginal = vocabulary.length
  const remaining = queue.length - currentIndex

  const markKnown = useCallback(async () => {
    if (!flipped) return

    // Mark as mastered in backend
    await fetch('/api/vocab/master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unit_id: unitId, word: current.word, mastered: true })
    })

    // Remove from queue by advancing index
    const nextIndex = currentIndex + 1
    if (nextIndex >= queue.length) {
      // New round or completion
      const newQueue = queue.slice(nextIndex)
      if (newQueue.length === 0) {
        setCompleted(true)
      } else {
        setQueue(newQueue)
        setCurrentIndex(0)
        setRoundCount(prev => prev + 1)
      }
    } else {
      setCurrentIndex(nextIndex)
    }
    setFlipped(false)
  }, [current, currentIndex, flipped, queue, unitId])

  const markUnknown = useCallback(async () => {
    if (!flipped) return

    // Un-mark mastery
    await fetch('/api/vocab/master', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unit_id: unitId, word: current.word, mastered: false })
    })

    setUnknownCount(prev => ({
      ...prev,
      [current.word]: (prev[current.word] || 0) + 1
    }))

    // Push this word to end of queue and advance
    const newQueue = [...queue, queue[currentIndex]]
    const nextIndex = currentIndex + 1

    if (nextIndex >= newQueue.length) {
      // Reached end of current round, start new round from beginning
      const remainingQueue = newQueue.slice(nextIndex)
      // Actually slice from currentIndex+1 onward, plus the repeated word is at end
      const trimmedQueue = newQueue.slice(currentIndex + 1)
      if (trimmedQueue.length === 0) {
        // edge case: shouldn't happen since we just added one
        setCompleted(true)
      } else {
        setQueue(trimmedQueue)
        setCurrentIndex(0)
        setRoundCount(prev => prev + 1)
      }
    } else {
      setQueue(newQueue)
      setCurrentIndex(nextIndex)
    }
    setFlipped(false)
  }, [current, currentIndex, flipped, queue, unitId])

  const restart = () => {
    setQueue([...vocabulary])
    setCurrentIndex(0)
    setFlipped(false)
    setRoundCount(1)
    setCompleted(false)
    setUnknownCount({})
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e) => {
      if (completed) {
        if (e.key === 'Enter') restart()
        return
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        setFlipped(prev => !prev)
      }
      if (e.key === 'ArrowRight' || e.key === '1') {
        if (flipped) markKnown()
      }
      if (e.key === 'ArrowLeft' || e.key === '2') {
        if (flipped) markUnknown()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [completed, flipped, markKnown, markUnknown])

  // Completion screen
  if (completed) {
    const hardWords = Object.entries(unknownCount)
      .filter(([_, count]) => count >= 3)
      .sort((a, b) => b[1] - a[1])

    const vocabMap = {}
    vocabulary.forEach(v => vocabMap[v.word] = v)

    return (
      <div className="flex flex-col items-center justify-center min-h-[500px]">
        <div className="text-6xl mb-6 animate-bounce">🎉</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">全部掌握！</h2>
        <p className="text-gray-500 mb-6">
          {totalOriginal} 个单词 · {roundCount} 轮复习
        </p>

        {hardWords.length > 0 && (
          <div className="w-full max-w-md mb-6">
            <h3 className="text-sm font-semibold text-danger mb-3">重点复习（出现3次以上）</h3>
            <div className="space-y-2">
              {hardWords.map(([word, count]) => {
                const v = vocabMap[word]
                return (
                  <div key={word} className="bg-danger-light/40 rounded-lg px-4 py-2 border border-danger/20">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-gray-800">{word}</span>
                      <span className="text-xs text-danger">{count}次不认识</span>
                    </div>
                    {v && <div className="text-sm text-gray-500">{v.chinese}</div>}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={restart}
            className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
          >
            再来一轮
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 border border-gray-200 text-gray-500 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            返回词汇表
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-3">按 Enter 再来一轮</p>
      </div>
    )
  }

  return (
    <div>
      {/* Progress header */}
      <div className="bg-gradient-to-r from-success/5 to-success/10 rounded-xl p-4 border border-success/20 mb-6">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">
            第 {roundCount} 轮 · 还剩 {remaining} 个单词
          </span>
          <span className="text-sm text-gray-400">
            空格翻转 · ←不认识 · →认识
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
          <div
            className="h-full bg-success rounded-full transition-all"
            style={{ width: `${(totalOriginal - remaining) / totalOriginal * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>已掌握 {totalOriginal - remaining}/{totalOriginal}</span>
          <span>本轮剩余 {remaining}</span>
        </div>
      </div>

      {/* Flash card */}
      <div
        className="flex justify-center mb-6"
        ref={cardRef}
      >
        <div
          className="flashcard-container cursor-pointer"
          onClick={() => setFlipped(prev => !prev)}
        >
          <div className={`flashcard-inner ${flipped ? 'flashcard-flipped' : ''}`}>
            {/* Front */}
            <div className="flashcard-front">
              <div className="flex items-center justify-center gap-2 mb-3">
                <span className="bg-primary/10 text-primary text-xs px-2 py-1 rounded-md font-medium">
                  {current.pos}
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); speak(current.word) }}
                  className="text-primary hover:text-primary-dark transition-colors text-lg"
                  title="朗读"
                >
                  🔊
                </button>
              </div>
              <div className="text-4xl font-bold text-gray-800 mb-2">
                {current.word}
              </div>
              <div className="text-sm text-gray-400 mt-4">
                点击翻转查看释义
              </div>
            </div>

            {/* Back */}
            <div className="flashcard-back">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-2xl font-bold text-gray-800">{current.word}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); speak(current.word) }}
                  className="text-primary hover:text-primary-dark transition-colors"
                  title="朗读"
                >
                  🔊
                </button>
              </div>
              <div className="text-sm text-gray-400 font-mono mb-3">
                {current.phonetic}
              </div>
              <div className="text-xl font-bold text-success mb-3">
                {current.chinese}
              </div>
              {current.example && (
                <div className="bg-gray-50 rounded-lg px-4 py-2 text-sm text-gray-600 italic">
                  {current.example}
                </div>
              )}
              <div className="text-xs text-gray-400 mt-2">
                {current.pos}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-4 justify-center">
        <button
          onClick={markUnknown}
          disabled={!flipped}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl font-medium transition-all ${
            flipped
              ? 'bg-danger text-white hover:bg-danger/80 shadow-lg shadow-danger/20'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          <span className="text-xl">✗</span>
          不认识
        </button>
        <button
          onClick={markKnown}
          disabled={!flipped}
          className={`flex items-center gap-2 px-8 py-3 rounded-xl font-medium transition-all ${
            flipped
              ? 'bg-success text-white hover:bg-success/80 shadow-lg shadow-success/20'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          <span className="text-xl">✓</span>
          认识
        </button>
      </div>

      {!flipped && (
        <p className="text-center text-xs text-gray-400 mt-3">先翻转卡片，再判断是否认识</p>
      )}
    </div>
  )
}