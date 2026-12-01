import { Navigate, Route, Routes } from 'react-router'
import { GuestOnly } from './auth/GuestOnly.tsx'
import { RequireAuth } from './auth/RequireAuth.tsx'
import { FeedPage } from './components/pages/FeedPage/FeedPage.tsx'
import { LoginPage } from './components/pages/LoginPage/LoginPage.tsx'
import { PostPage } from './components/pages/PostPage/PostPage.tsx'
import { PublishPage } from './components/pages/PublishPage/PublishPage.tsx'
import { RegisterPage } from './components/pages/RegisterPage/RegisterPage.tsx'

function App() {
  return (
    <Routes>
      {/* Públicas: visitantes leem o feed e os posts. */}
      <Route path="/" element={<FeedPage />} />
      <Route path="/posts/:postId" element={<PostPage />} />
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="/publicar" element={<PublishPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
