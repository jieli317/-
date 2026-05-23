import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import UnitPage from './pages/UnitPage'
import Grammar from './pages/Grammar'
import Vocab from './pages/Vocab'
import Quiz from './pages/Quiz'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-bg">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/unit/:id" element={<UnitPage />} />
            <Route path="/unit/:id/grammar" element={<Grammar />} />
            <Route path="/unit/:id/vocab" element={<Vocab />} />
            <Route path="/unit/:id/quiz" element={<Quiz />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}