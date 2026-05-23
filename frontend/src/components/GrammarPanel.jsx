import { useState } from 'react'

export default function GrammarPanel({ grammar }) {
  const [expandedRule, setExpandedRule] = useState(null)

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-xl p-5 border border-primary/20">
        <h2 className="text-xl font-bold text-primary-dark mb-1">{grammar.topic}</h2>
        <p className="text-sm text-gray-500">共 {grammar.rules.length} 条规则 · {grammar.commonMistakes.length} 个易错点</p>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-3">语法规则</h3>
        <div className="space-y-3">
          {grammar.rules.map((rule, i) => (
            <div
              key={i}
              className="bg-card rounded-xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <button
                onClick={() => setExpandedRule(expandedRule === i ? null : i)}
                className="w-full px-5 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="bg-primary/10 text-primary w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold">
                    {i + 1}
                  </span>
                  <span className="font-semibold text-gray-800">{rule.rule}</span>
                </div>
                <span className={`text-gray-400 transition-transform ${expandedRule === i ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>

              {expandedRule === i && (
                <div className="px-5 pb-4 border-t border-gray-50 pt-3">
                  <p className="text-gray-600 mb-3">{rule.explanation}</p>
                  <div className="space-y-2">
                    {rule.examples.map((ex, j) => (
                      <div key={j} className="bg-success-light/40 rounded-lg px-4 py-2 text-sm">
                        <span className="text-success font-bold mr-1">✓</span>
                        {ex}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-700 mb-3">常见错误</h3>
        <div className="space-y-3">
          {grammar.commonMistakes.map((m, i) => (
            <div key={i} className="bg-danger-light/40 rounded-xl p-4 border border-danger/20">
              <div className="flex items-start gap-2 mb-2">
                <span className="text-danger font-bold mt-0.5">⚠</span>
                <span className="font-semibold text-gray-800">{m.mistake}</span>
              </div>
              <p className="text-gray-600 text-sm ml-6 mb-2">{m.correct}</p>
              <div className="ml-6 bg-white rounded-lg px-4 py-2 text-sm font-mono">
                {m.example}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}