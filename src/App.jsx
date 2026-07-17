import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Landing from './views/Landing'
import HostView from './views/HostView'
import BoardView from './views/BoardView'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/host" element={<HostView />} />
        <Route path="/board" element={<BoardView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
