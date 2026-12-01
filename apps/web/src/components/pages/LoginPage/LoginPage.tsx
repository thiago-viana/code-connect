import { useLocation } from 'react-router'
import { useAuth } from '../../../auth/useAuth.ts'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.ts'
import { AuthRedirect } from '../../molecules/AuthRedirect/AuthRedirect.tsx'
import { FormAlert } from '../../molecules/FormAlert/FormAlert.tsx'
import { LoginForm } from '../../organisms/LoginForm/LoginForm.tsx'
import { SocialLogin } from '../../organisms/SocialLogin/SocialLogin.tsx'
import { AuthTemplate } from '../../templates/AuthTemplate/AuthTemplate.tsx'

const banner = {
  desktop: {
    src: '/banners/login-desktop.webp',
    width: 407,
    height: 636,
  },
  tablet: {
    src: '/banners/login-tablet.webp',
    width: 528,
    height: 415,
  },
  mobile: {
    src: '/banners/login-mobile.webp',
    width: 296,
    height: 360,
  },
  alt: 'Code Connect: uma pessoa programando em um ambiente cercado de telas',
}

export function LoginPage() {
  useDocumentTitle('Login')

  const { login } = useAuth()
  // Aviso deixado pelo cadastro quando o login automático falha.
  const notice = (useLocation().state as { notice?: string } | null)?.notice

  // O login social ainda não existe na API.
  function handleSocialLogin() {}

  return (
    <AuthTemplate
      banner={banner}
      title="Login"
      subtitle="Boas-vindas! Faça seu login."
      footer={
        <div className="flex flex-col gap-6">
          <SocialLogin onSelect={handleSocialLogin} />
          <AuthRedirect
            question="Ainda não tem conta?"
            linkText="Crie seu cadastro!"
            to="/cadastro"
            icon="clipboard"
          />
        </div>
      }
    >
      {notice && <FormAlert message={notice} tone="success" />}
      <LoginForm onSubmit={login} />
    </AuthTemplate>
  )
}
