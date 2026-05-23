import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import GrammarPanel from '../components/GrammarPanel'

export default function Grammar() {
  const { id } = useParams()
  const unitId = parseInt(id)
  const [unit, setUnit] = useState(null)
  const [loading, setLoading] = useState(true)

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
        <span className="text-gray-700 font-medium">语法讲解</span>
      </nav>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📖 语法讲解</h1>
        <div className="flex gap-2">
          <Link
            to={`/unit/${unitId}/vocab`}
            className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50 transition-colors"
          >
            📝 词汇表 →
          </Link>
          <Link
            to={`/unit/${unitId}/quiz`}
            className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50 transition-colors"
          >
            ✏️ 练习题 →
          </Link>
        </div>
      </div>

      <GrammarPanel grammar={unit.grammar} />
    </div>
  )
}