import { Link } from 'react-router-dom'

const MODULE_COLORS = {
  'Module 1 Music & Communication': { bg: '#dbeafe', border: '#3b82f6', text: '#1e40af' },
  'Module 2 Honesty & Helping': { bg: '#dcfce7', border: '#22c55e', text: '#166534' },
  'Module 3 Into the wild': { bg: '#fef3c7', border: '#f59e0b', text: '#92400e' },
  'Module 4 Forests & Environment': { bg: '#fce7f3', border: '#ec4899', text: '#9d174d' },
}

export default function KnowledgeMap({ units, moduleMap }) {
  const centerX = 400
  const centerY = 250
  const moduleRadius = 160
  const unitRadius = 90

  const modules = Object.keys(moduleMap)
  const moduleAngles = modules.map((_, i) => (i * 2 * Math.PI / modules.length) - Math.PI / 2)

  const modulePositions = moduleAngles.map(angle => ({
    x: centerX + moduleRadius * Math.cos(angle),
    y: centerY + moduleRadius * Math.sin(angle),
  }))

  const unitPositions = []
  modules.forEach((mod, mi) => {
    const modUnits = moduleMap[mod]
    const baseAngle = moduleAngles[mi]
    const spread = Math.PI / 4
    modUnits.forEach((u, ui) => {
      const angle = baseAngle + (ui - (modUnits.length - 1) / 2) * (spread / Math.max(modUnits.length - 1, 1))
      unitPositions.push({
        unit: u,
        module: mod,
        x: modulePositions[mi].x + unitRadius * Math.cos(angle),
        y: modulePositions[mi].y + unitRadius * Math.sin(angle),
      })
    })
  })

  return (
    <div className="bg-card rounded-xl shadow-sm border border-gray-100 p-4 overflow-x-auto">
      <h3 className="text-sm font-semibold text-gray-500 mb-2">知识地图</h3>
      <svg viewBox="0 0 800 500" className="w-full" style={{ minWidth: 600 }}>
        <defs>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.1" />
          </filter>
        </defs>

        {modules.map((mod, mi) => {
          const colors = MODULE_COLORS[mod] || { bg: '#f3f4f6', border: '#9ca3af', text: '#374151' }
          return (
            <g key={mod}>
              <line
                x1={centerX} y1={centerY}
                x2={modulePositions[mi].x} y2={modulePositions[mi].y}
                stroke={colors.border} strokeWidth="2" strokeOpacity="0.3"
              />
              {moduleMap[mod].map(u => {
                const up = unitPositions.find(p => p.unit.id === u.id)
                return (
                  <line
                    key={u.id}
                    x1={modulePositions[mi].x} y1={modulePositions[mi].y}
                    x2={up.x} y2={up.y}
                    stroke={colors.border} strokeWidth="1.5" strokeOpacity="0.2" strokeDasharray="4 2"
                  />
                )
              })}
              <circle
                cx={modulePositions[mi].x} cy={modulePositions[mi].y} r="40"
                fill={colors.bg} stroke={colors.border} strokeWidth="2" filter="url(#shadow)"
              />
              <text
                x={modulePositions[mi].x} y={modulePositions[mi].y}
                textAnchor="middle" dominantBaseline="middle"
                fontSize="9" fill={colors.text} fontWeight="600"
              >
                {mod.replace('Module ', 'M').split(' ').slice(0, 2).join(' ')}
              </text>
            </g>
          )
        })}

        <circle
          cx={centerX} cy={centerY} r="50"
          fill="#1e293b" filter="url(#shadow)"
        />
        <text x={centerX} y={centerY - 8} textAnchor="middle" fill="white" fontSize="11" fontWeight="700">
          七下英语
        </text>
        <text x={centerX} y={centerY + 8} textAnchor="middle" fill="#94a3b8" fontSize="9">
          8 Units
        </text>

        {unitPositions.map(({ unit, module, x, y }) => {
          const colors = MODULE_COLORS[module] || { bg: '#f3f4f6', border: '#9ca3af', text: '#374151' }
          return (
            <Link key={unit.id} to={`/unit/${unit.id}`}>
              <circle cx={x} cy={y} r="28" fill="white" stroke={colors.border} strokeWidth="1.5" filter="url(#shadow)" />
              <text x={x} y={y - 5} textAnchor="middle" fontSize="8" fill={colors.text} fontWeight="600">
                U{unit.id}
              </text>
              <text x={x} y={y + 7} textAnchor="middle" fontSize="6" fill="#6b7280">
                {unit.grammarTopic.length > 8 ? unit.grammarTopic.slice(0, 8) + '…' : unit.grammarTopic}
              </text>
            </Link>
          )
        })}
      </svg>
    </div>
  )
}