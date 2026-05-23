import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="bg-sidebar text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-wide flex items-center gap-2">
          <span className="text-2xl">📚</span>
          <span>七下英语 · 知识点精讲</span>
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link to="/" className="text-gray-300 hover:text-white transition-colors">首页</Link>
          <span className="text-gray-500">沪教牛津版 2025</span>
        </div>
      </div>
    </nav>
  )
}