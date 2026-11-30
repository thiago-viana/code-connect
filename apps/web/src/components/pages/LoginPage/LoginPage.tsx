import { AuthRedirect } from '../../molecules/AuthRedirect/AuthRedirect.tsx'
import { LoginForm } from '../../organisms/LoginForm/LoginForm.tsx'
import { SocialLogin } from '../../organisms/SocialLogin/SocialLogin.tsx'
import { AuthTemplate } from '../../templates/AuthTemplate/AuthTemplate.tsx'

const banner = {
  desktop: '/banners/login-desktop.png',
  tablet: '/banners/login-tablet.png',
  mobile: '/banners/login-mobile.png',
  alt: 'Code Connect: uma pessoa programando em um ambiente cercado de telas',
}

export function LoginPage() {
  // Ponto de ligação com a API: a autenticação ainda não existe.
  function handleLogin() {}
  function handleSocialLogin() {}

  return (
    <AuthTemplate
      banner={banner}
      title="Login"
      subtitle="Boas-vindas! Faça seu login."
      footer={
        <div className="flex flex-col gap-7">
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
      <LoginForm onSubmit={handleLogin} />
    </AuthTemplate>
  )
}
