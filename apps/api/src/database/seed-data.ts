// Conteúdo mockado do seed. A ordem importa: a posição define o id.

/** Senha de todos os usuários do seed. Só para desenvolvimento. */
export const SEED_PASSWORD = 'senha-seed-123';

export const users = [
  { name: 'Júlio Andrade', email: 'julio@seed.example.com' },
  { name: 'Márcia Souza', email: 'marcia@seed.example.com' },
  { name: 'Gabriel Luz', email: 'gabriel@seed.example.com' },
  { name: 'Marcela Lins', email: 'marcela@seed.example.com' },
  { name: 'Bia Ferraz', email: 'bia@seed.example.com' },
  { name: 'Renato Okada', email: 'renato@seed.example.com' },
];

export const snippets = {
  compose: `const compose = (...fns) => (value) =>
  fns.reduceRight((result, fn) => fn(result), value)

const shout = compose(
  (text) => text + '!',
  (text) => text.toUpperCase(),
)`,
  hook: `function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}`,
  grid: `.cards {
  display: grid;
  gap: 1.5rem;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
}`,
  focus: `function trapFocus(dialog) {
  const focusable = dialog.querySelectorAll('button, [href], input')
  const first = focusable[0]
  const last = focusable[focusable.length - 1]

  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return
    if (event.shiftKey && document.activeElement === first) last.focus()
    else if (!event.shiftKey && document.activeElement === last) first.focus()
  })
}`,
  sql: `SELECT date_trunc('day', created_at) AS dia, count(*) AS total
FROM pedidos
GROUP BY dia
ORDER BY dia DESC;`,
};

type SeedPost = {
  title: string;
  description: string;
  tags: string[];
  code?: keyof typeof snippets;
};

export const posts: SeedPost[] = [
  {
    title: 'Kit de interface em tons pastel',
    description:
      'Componentes de login, avaliação e pagamento com sombras suaves, prontos para um aplicativo.',
    tags: ['Front-end', 'Design', 'CSS'],
    code: 'grid',
  },
  {
    title: 'Aplicativo de agendamento para barbearia',
    description:
      'Protótipo mobile com escolha de serviço, horário e profissional em poucas telas.',
    tags: ['Mobile', 'React'],
  },
  {
    title: 'Painéis para transmissões ao vivo',
    description:
      'Coleção de painéis com degradê para canais de streaming, com variações de cor.',
    tags: ['Design'],
  },
  {
    title: 'Gradientes animados só com CSS',
    description:
      'Fundos com animações leves, sem JavaScript, respeitando a preferência por menos movimento.',
    tags: ['CSS', 'Front-end', 'Acessibilidade'],
    code: 'grid',
  },
  {
    title: 'Landing page isométrica',
    description:
      'Página de apresentação com ilustrações isométricas e seções responsivas.',
    tags: ['Front-end', 'Design'],
  },
  {
    title: 'Componentes de upload e notificação',
    description:
      'Cartões de envio de arquivo, avisos e indicadores de progresso para temas escuros.',
    tags: ['React', 'Front-end'],
    code: 'hook',
  },
  {
    title: 'Botões para jogos em 2D',
    description:
      'Conjunto de botões e barras para menus de jogos, com estados de foco e pressionado.',
    tags: ['Design', 'Games'],
  },
  {
    title: 'Controles deslizantes personalizados',
    description:
      'Sliders com degradê que continuam funcionando pelo teclado e por leitores de tela.',
    tags: ['Acessibilidade', 'CSS'],
    code: 'focus',
  },
  {
    title: 'Biblioteca de elementos de interface',
    description:
      'Formulários, calendários e menus em um mesmo padrão visual, nas versões clara e roxa.',
    tags: ['Design', 'Front-end'],
  },
  {
    title: 'Hook para atrasar buscas no React',
    description:
      'Um hook pequeno que evita uma requisição a cada tecla digitada no campo de busca.',
    tags: ['React', 'JavaScript'],
    code: 'hook',
  },
  {
    title: 'Composição de funções na prática',
    description:
      'Como juntar funções pequenas para montar transformações de dados fáceis de testar.',
    tags: ['JavaScript'],
    code: 'compose',
  },
  {
    title: 'Foco preso em janelas modais',
    description:
      'Mantém a navegação por teclado dentro do diálogo e devolve o foco ao fechar.',
    tags: ['Acessibilidade', 'JavaScript'],
    code: 'focus',
  },
  {
    title: 'Grade responsiva sem media queries',
    description:
      'Cartões que se reorganizam sozinhos conforme o espaço disponível, com CSS Grid.',
    tags: ['CSS', 'Front-end'],
    code: 'grid',
  },
  {
    title: 'Relatório diário com PostgreSQL',
    description:
      'Consulta que agrupa pedidos por dia, pronta para alimentar um painel de vendas.',
    tags: ['Back-end', 'SQL'],
    code: 'sql',
  },
  {
    title: 'API REST com NestJS',
    description:
      'Estrutura de módulos, validação de entrada e respostas paginadas em uma API pequena.',
    tags: ['Back-end', 'Node.js'],
  },
  {
    title: 'Formulários acessíveis passo a passo',
    description:
      'Rótulos, mensagens de erro e ordem de foco para formulários que todos conseguem usar.',
    tags: ['Acessibilidade', 'Front-end'],
  },
  {
    title: 'Tema escuro com variáveis CSS',
    description:
      'Troca de tema sem recarregar a página, com contraste conferido nas duas versões.',
    tags: ['CSS', 'Acessibilidade'],
  },
  {
    title: 'Animações de carregamento',
    description:
      'Esqueletos e indicadores discretos para mostrar que algo está acontecendo.',
    tags: ['CSS', 'Design'],
  },
  {
    title: 'Testes de componentes React',
    description:
      'Exemplos que testam o que o usuário vê, buscando por papel e por rótulo.',
    tags: ['React', 'Testes'],
  },
  {
    title: 'Autenticação com JSON Web Token',
    description:
      'Emissão e verificação de tokens, com os cuidados que evitam as falhas mais comuns.',
    tags: ['Back-end', 'Node.js'],
  },
  {
    title: 'Paginação eficiente no banco',
    description:
      'Quando a paginação por deslocamento basta e quando vale trocar por cursores.',
    tags: ['SQL', 'Back-end'],
    code: 'sql',
  },
  {
    title: 'Microinterações com botões',
    description:
      'Pequenos retornos visuais que deixam as ações da interface mais claras.',
    tags: ['Design', 'Front-end'],
  },
  {
    title: 'Docker para o ambiente local',
    description:
      'Banco de dados em contêiner, com dados persistidos e verificação de saúde.',
    tags: ['DevOps', 'Back-end'],
  },
  {
    title: 'Meu primeiro projeto com TypeScript',
    description:
      'O que aprendi migrando uma lista de tarefas em JavaScript para tipos estritos.',
    tags: ['TypeScript', 'JavaScript'],
  },
];

/** Conversas, distribuídas entre os primeiros posts. */
export const conversations = [
  { text: 'Achei muito bom seu código, parabéns!', replies: [] },
  {
    text: 'Quanto tempo você levou para finalizar esse projeto?',
    replies: ['Até que foi rápido, uns 3 dias!'],
  },
  {
    text: 'Espero chegar um dia nesse nível! Muito bom!',
    replies: [
      'Obrigado! Você vai mandar muito bem. Se precisar de ajuda, é só chamar.',
      'Oba! Vou mandar uma mensagem!',
    ],
  },
  { text: 'Dá para usar isso em produção?', replies: [] },
];
