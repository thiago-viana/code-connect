import { useNavigate } from 'react-router'
import { createUser } from '../../../api/auth.ts'
import { useAuth } from '../../../auth/useAuth.ts'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle.ts'
import { AuthRedirect } from '../../molecules/AuthRedirect/AuthRedirect.tsx'
import {
  RegisterForm,
  type Registration,
} from '../../organisms/RegisterForm/RegisterForm.tsx'
import { SocialLogin } from '../../organisms/SocialLogin/SocialLogin.tsx'
import { AuthTemplate } from '../../templates/AuthTemplate/AuthTemplate.tsx'

const banner = {
  desktop: {
    src: '/banners/register-desktop.webp',
    width: 407,
    height: 683,
  },
  tablet: {
    src: '/banners/register-tablet.webp',
    width: 482,
    height: 415,
  },
  mobile: {
    src: '/banners/register-mobile.webp',
    width: 296,
    height: 360,
  },
  alt: 'Code Connect: uma pessoa diante de um notebook, cercada de telas',
}

export function RegisterPage() {
  useDocumentTitle('Cadastro')

  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleRegister({ remember, ...user }: Registration) {
    await createUser(user)
    try {
      await login({ email: user.email, password: user.password, remember })
    } catch {
      // A conta já existe: repetir o cadastro daria "email já cadastrado".
      navigate('/login', { state: { notice: 'Conta criada. Faça seu login.' } })
    }
  }

  // O login social ainda não existe na API.
  function handleSocialLogin() {}

  return (
    <AuthTemplate
      banner={banner}
      title="Cadastro"
      subtitle="Olá! Preencha seus dados."
      density="compact"
      footer={
        <div className="flex flex-col gap-6">
          <SocialLogin onSelect={handleSocialLogin} />
          <AuthRedirect
            question="Já tem conta?"
            linkText="Faça seu login!"
            to="/login"
            icon="login"
            layout="inline"
          />
        </div>
      }
    >
      <RegisterForm onSubmit={handleRegister} />
    </AuthTemplate>
  )
}
