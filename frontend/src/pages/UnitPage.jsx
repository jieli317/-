import { useState, useEffect } from 'react'
import { useParams, Link, Outlet } from 'react-router-dom'

export default function UnitPage() {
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
      <div className="mb-6">
        <Link to="/" className="text-primary hover:underline text-sm mb-2 inline-block">
          ← 返回首页
        </Link>
        <div className="flex items-center gap-3 mt-1">
          <span className="bg-primary/10 text-primary text-sm font-semibold px-3 py-1 rounded-lg">
            Unit {unit.id}
          </span>
          <h1 className="text-2xl font-bold text-gray-800">{unit.title}</h1>
        </div>
        <p className="text-gray-500 mt-1">{unit.module} · 语法重点：{unit.grammar.topic}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Link
          to={`/unit/${unitId}/grammar`}
          className="group bg-card rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-primary/30 transition-all p-5"
        >
          <div className="text-3xl mb-3">📖</div>
          <h3 className="text-lg font-bold text-gray-800 group-hover:text-primary transition-colors">语法讲解</h3>
          <p className="text-sm text-gray-500 mt-1">{unit.grammar.rules.length} 条规则 · {unit.grammar.commonMistakes.length} 个易错点</p>
          <div className="mt-3 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            开始学习 →
          </div>
        </Link>

        <Link
          to={`/unit/${unitId}/vocab`}
          className="group bg-card rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-success/30 transition-all p-5"
        >
          <div className="text-3xl mb-3">📝</div>
          <h3 className="text-lg font-bold text-gray-800 group-hover:text-success transition-colors">词汇表</h3>
          <p className="text-sm text-gray-500 mt-1">{unit.vocabulary.length} 个单词 · {unit.keyPhrases.length} 个重点短语</p>
          <div className="mt-3 text-success text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            开始记忆 →
          </div>
        </Link>

        <Link
          to={`/unit/${unitId}/quiz`}
          className="group bg-card rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-warning/30 transition-all p-5"
        >
          <div className="text-3xl mb-3">✏️</div>
          <h3 className="text-lg font-bold text-gray-800 group-hover:text-warning transition-colors">练习题</h3>
          <p className="text-sm text-gray-500 mt-1">15 道练习 · 选择 · 填空 · 判断</p>
          <div className="mt-3 text-warning text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            开始练习 →
          </div>
        </Link>
      </div>
    </div>
  )
}