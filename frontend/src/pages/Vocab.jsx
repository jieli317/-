import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import VocabTable from '../components/VocabTable'
import FlashCard from '../components/FlashCard'

export default function Vocab() {
  const { id } = useParams()
  const unitId = parseInt(id)
  const [unit, setUnit] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('list')

  useEffect(() => {
    setLoading(true)
    fetch(`/api/units/${unitId}`)
      .then(r => r.json())
      .then(data => { setUnit(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [unitId])

  if (loading) {
    return <div className="text-center py-20 text-gray-500 text-lg">加载中...</div>
  }

  if (!unit) {
    return <div className="text-center py-20 text-gray-500">未找到该单元</div>
  }

  return (
    <div>
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
        <Link to="/" className="hover:text-primary transition-colors">首页</Link>
        <span>/</span>
        <Link to={`/unit/${unitId}`} className="hover:text-primary transition-colors">Unit {unitId} {unit.title}</Link>
        <span>/</span>
        <span className="text-gray-700 font-medium">词汇</span>
      </nav>

      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-800">📝 词汇</h1>
        <div className="flex gap-2">
          <Link
            to={`/unit/${unitId}/grammar`}
            className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50 transition-colors"
          >
            ← 📖 语法讲解
          </Link>
          <Link
            to={`/unit/${unitId}/quiz`}
            className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50 transition-colors"
          >
            ✏️ 练习题 →
          </Link>
        </div>
      </div>

      {/* Mode switch */}
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
        <button
          onClick={() => setMode('list')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === 'list'
              ? 'bg-white shadow-sm text-primary'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          📋 词汇表
        </button>
        <button
          onClick={() => setMode('flashcard')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
            mode === 'flashcard'
              ? 'bg-white shadow-sm text-success'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          🃏 闪卡记忆
        </button>
      </div>

      {mode === 'list' && (
        <VocabTable unitId={unitId} vocabulary={unit.vocabulary} keyPhrases={unit.keyPhrases} />
      )}
      {mode === 'flashcard' && (
        <FlashCard unitId={unitId} vocabulary={unit.vocabulary} />
      )}
    </div>
  )
}