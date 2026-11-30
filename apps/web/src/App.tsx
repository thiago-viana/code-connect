import { Navigate, Route, Routes } from 'react-router'
import { LoginPage } from './components/pages/LoginPage/LoginPage.tsx'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
