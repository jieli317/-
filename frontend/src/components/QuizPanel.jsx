import { useState } from 'react'

export default function QuizPanel({ unitId, quiz }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [showResult, setShowResult] = useState({})
  const [fillInputs, setFillInputs] = useState({})
  const [judgeInputs, setJudgeInputs] = useState({})

  if (!quiz || !quiz.questions || quiz.questions.length === 0) {
    return <div className="text-center py-8 text-gray-400">暂无练习题</div>
  }

  const questions = quiz.questions
  const total = questions.length
  const current = questions[currentIndex]
  const answered = Object.keys(showResult).length
  const correctCount = Object.values(showResult).filter(v => v).length

  const handleSubmit = async () => {
    let isCorrect = false

    if (current.type === 'choice') {
      isCorrect = answers[current.id] === current.answer
    } else if (current.type === 'fill') {
      const input = (fillInputs[current.id] || '').trim()
      isCorrect = input.toLowerCase() === current.answer.toLowerCase()
    } else if (current.type === 'judge') {
      isCorrect = judgeInputs[current.id] === current.answer
    }

    setShowResult(prev => ({ ...prev, [current.id]: isCorrect }))

    await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        unit_id: unitId,
        question_id: current.id,
        correct: isCorrect ? 1 : 0
      })
    })
  }

  const handleNext = () => {
    if (currentIndex < total - 1) {
      setCurrentIndex(prev => prev + 1)
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1)
    }
  }

  const answeredIds = new Set(Object.keys(showResult))
  const isAnswered = answeredIds.has(current.id)
  const result = showResult[current.id]

  return (
    <div>
      <div className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-xl p-5 border border-primary/20 mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-gray-800">{quiz.title}</h2>
          <span className="text-sm text-gray-500">
            第 {currentIndex + 1}/{total} 题
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{ width: `${answered / total * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400">
          <span>已答 {answered} 题</span>
          <span className="text-success">正确 {correctCount} 题</span>
          {answered > 0 && (
            <span>正确率 {Math.round(correctCount / answered * 100)}%</span>
          )}
        </div>
      </div>

      <div className="bg-card rounded-xl border border-gray-100 shadow-sm p-6 mb-4">
        <div className="flex items-center gap-2 mb-4">
          <span className={`text-xs px-2 py-1 rounded-md font-medium ${
            current.type === 'choice' ? 'bg-primary/10 text-primary' :
            current.type === 'fill' ? 'bg-success/10 text-success' :
            'bg-warning/10 text-warning'
          }`}>
            {current.type === 'choice' ? '选择题' : current.type === 'fill' ? '填空题' : '判断题'}
          </span>
        </div>

        <p className="text-lg font-medium text-gray-800 mb-5">{current.question}</p>

        {current.type === 'choice' && (
          <div className="space-y-2">
            {current.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => !isAnswered && setAnswers(prev => ({ ...prev, [current.id]: opt }))}
                disabled={isAnswered}
                className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                  answers[current.id] === opt
                    ? isAnswered
                      ? opt === current.answer
                        ? 'bg-success-light border-success text-success-dark'
                        : 'bg-danger-light border-danger text-danger-dark'
                      : 'bg-primary/5 border-primary text-primary'
                    : isAnswered && opt === current.answer
                      ? 'bg-success-light border-success text-success-dark'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {current.type === 'fill' && (
          <div>
            <input
              type="text"
              value={fillInputs[current.id] || ''}
              onChange={e => setFillInputs(prev => ({ ...prev, [current.id]: e.target.value }))}
              disabled={isAnswered}
              placeholder="请输入答案..."
              className={`w-full px-4 py-3 rounded-lg border text-sm focus:outline-none ${
                isAnswered
                  ? result
                    ? 'bg-success-light border-success'
                    : 'bg-danger-light border-danger'
                  : 'border-gray-200 focus:border-primary'
              }`}
            />
          </div>
        )}

        {current.type === 'judge' && (
          <div className="flex gap-3">
            {['对', '错'].map(opt => (
              <button
                key={opt}
                onClick={() => !isAnswered && setJudgeInputs(prev => ({ ...prev, [current.id]: opt }))}
                disabled={isAnswered}
                className={`flex-1 px-4 py-3 rounded-lg border transition-all font-medium ${
                  judgeInputs[current.id] === opt
                    ? isAnswered
                      ? opt === current.answer
                        ? 'bg-success-light border-success text-success-dark'
                        : 'bg-danger-light border-danger text-danger-dark'
                      : 'bg-primary/5 border-primary text-primary'
                    : isAnswered && opt === current.answer
                      ? 'bg-success-light border-success text-success-dark'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                {opt === '对' ? '✓ 正确' : '✗ 错误'}
              </button>
            ))}
          </div>
        )}

        {isAnswered && (
          <div className={`mt-4 p-4 rounded-lg ${
            result ? 'bg-success-light/50' : 'bg-danger-light/50'
          }`}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">{result ? '🎉' : '💡'}</span>
              <span className={`font-semibold ${result ? 'text-success-dark' : 'text-danger-dark'}`}>
                {result ? '回答正确！' : '回答错误'}
              </span>
            </div>
            <p className="text-sm text-gray-600 ml-8">{current.explanation}</p>
          </div>
        )}

        {!isAnswered && (
          <button
            onClick={handleSubmit}
            disabled={
              (current.type === 'choice' && !answers[current.id]) ||
              (current.type === 'fill' && !fillInputs[current.id]?.trim()) ||
              (current.type === 'judge' && !judgeInputs[current.id])
            }
            className="mt-5 w-full py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            提交答案
          </button>
        )}
      </div>

      <div className="flex justify-between">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="px-5 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50 disabled:opacity-30"
        >
          ← 上一题
        </button>
        <button
          onClick={handleNext}
          disabled={currentIndex === total - 1}
          className="px-5 py-2 border border-gray-200 rounded-lg text-sm text-gray-500 hover:bg-gray-50 disabled:opacity-30"
        >
          下一题 →
        </button>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-gray-500 mb-2">题目导航</h3>
        <div className="flex flex-wrap gap-1.5">
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentIndex(i)}
              className={`w-8 h-8 rounded text-xs font-medium transition-all ${
                i === currentIndex
                  ? 'bg-primary text-white shadow'
                  : answeredIds.has(q.id)
                    ? showResult[q.id]
                      ? 'bg-success-light text-success-dark'
                      : 'bg-danger-light text-danger-dark'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}