import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import KnowledgeMap from '../components/KnowledgeMap'

export default function Home() {
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/units')
      .then(r => r.json())
      .then(data => { setUnits(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) {
    return <div className="text-center py-20 text-gray-500 text-lg">加载中...</div>
  }

  const moduleMap = {}
  units.forEach(u => {
    if (!moduleMap[u.module]) moduleMap[u.module] = []
    moduleMap[u.module].push(u)
  })

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">七年级下册英语知识点</h1>
        <p className="text-gray-500">8个单元 · 语法精讲 · 词汇表 · 练习题 · 知识地图</p>
      </div>

      <div className="mb-10">
        <KnowledgeMap units={units} moduleMap={moduleMap} />
      </div>

      {Object.entries(moduleMap).map(([module, moduleUnits]) => (
        <div key={module} className="mb-8">
          <h2 className="text-lg font-semibold text-gray-600 mb-3 border-b border-gray-200 pb-2">
            {module}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {moduleUnits.map(unit => (
              <Link
                key={unit.id}
                to={`/unit/${unit.id}`}
                className="block bg-card rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="inline-block bg-primary/10 text-primary text-xs font-semibold px-2 py-1 rounded-md mb-2">
                        Unit {unit.id}
                      </span>
                      <h3 className="text-lg font-bold text-gray-800">{unit.title}</h3>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-primary">{unit.id}</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-500 mb-3">
                    语法重点：{unit.grammarTopic}
                  </p>

                  <div className="flex gap-3 mb-3">
                    <Link
                      to={`/unit/${unit.id}/grammar`}
                      className="text-xs bg-primary/8 text-primary px-2.5 py-1 rounded-md hover:bg-primary/15 transition-colors"
                    >📖 语法</Link>
                    <Link
                      to={`/unit/${unit.id}/vocab`}
                      className="text-xs bg-success/8 text-success px-2.5 py-1 rounded-md hover:bg-success/15 transition-colors"
                    >📝 词汇</Link>
                    <Link
                      to={`/unit/${unit.id}/quiz`}
                      className="text-xs bg-warning/8 text-warning px-2.5 py-1 rounded-md hover:bg-warning/15 transition-colors"
                    >✏️ 练习</Link>
                  </div>

                  <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">词汇</span>
                      <span className="font-medium text-gray-700">
                        {unit.vocabProgress.mastered}/{unit.vocabCount}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-gray-400">练习</span>
                      <span className="font-medium text-gray-700">
                        {unit.quizProgress.total > 0
                          ? `${Math.round(unit.quizProgress.correct / unit.quizProgress.total * 100)}%`
                          : '未开始'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-success rounded-full transition-all"
                      style={{
                        width: unit.vocabCount > 0
                          ? `${unit.vocabProgress.mastered / unit.vocabCount * 100}%`
                          : '0%'
                      }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}