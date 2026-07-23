-- Seed data for portfolio-backend-v2 (idempotent)
-- Certifications
INSERT INTO certifications (slug, name, badge_url, certification_url, favorite, created_at)
VALUES
  ('az-900', 'AZ-900', 'https://images.credly.com/size/340x340/images/be8fcaeb-c769-4858-b567-ffaaa73ce8cf/image.png', 'https://learn.microsoft.com/en-us/users/diegoparreira/transcript/dz392a842wxomlk', true, now()),
  ('technology-engineer', 'Technology Engineer', 'https://images.credly.com/size/680x680/images/d10cd956-c318-423a-9a87-e68724a8c1bd/blob', 'https://www.credly.com/badges/fcb55c69-896f-4951-87cb-301a44c1bec3/linked_in?t=t0najc', true, now())
ON CONFLICT (slug) DO UPDATE
  SET name = EXCLUDED.name,
      badge_url = EXCLUDED.badge_url,
      certification_url = EXCLUDED.certification_url,
      favorite = EXCLUDED.favorite;

-- Skills
INSERT INTO skills (name, icon_url, favorite, created_at)
VALUES
  ('Node.js', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg', true, '2025-06-10T02:23:09.822247+00:00'),
  ('PostgreSQL', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg', true, '2025-06-10T02:23:09.822247+00:00'),
  ('TypeScript', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg', true, '2025-06-10T02:23:09.822247+00:00'),
  ('HTML5', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg', false, '2025-06-10T02:23:09.822247+00:00'),
  ('CSS3', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg', false, '2025-06-10T02:23:09.822247+00:00'),
  ('Git', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', false, '2025-06-10T02:23:09.822247+00:00'),
  ('AWS', 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/amazonwebservices/amazonwebservices-original-wordmark.svg', false, '2025-06-10T04:51:43.790846+00:00'),
  ('Python', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', false, '2025-06-10T02:23:09.822247+00:00'),
  ('JavaScript', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', false, '2025-06-10T02:23:09.822247+00:00'),
  ('React', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', false, '2025-06-10T02:23:09.822247+00:00'),
  ('Docker', 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg', false, '2025-06-10T02:23:09.822247+00:00')
ON CONFLICT (name) DO UPDATE
  SET icon_url = EXCLUDED.icon_url,
      favorite = EXCLUDED.favorite;

-- Projects
-- For i18n we store name/description as jsonb so frontend can pick the locale it needs.
INSERT INTO projects (slug, name, description, technologies, stack, github_url, live_url, repo_private, favorite, type, roles, features, results, created_at)
VALUES
  (
    'chef-claude',
  $$ {"pt-BR":"Chef Claude","en":"Chef Claude"} $$::jsonb,
  $$ {"pt-BR":"Aplicação interativa em React que utiliza IA para sugerir receitas com base nos ingredientes informados pelo usuário. A integração foi feita com o Hugging Face via Supabase Edge Functions, incluindo alternância de idioma e remoção dinâmica de ingredientes.","en":"An interactive React application that uses AI to suggest recipes based on user-provided ingredients. Integrated with Hugging Face via Supabase Edge Functions, featuring language switching and dynamic ingredient removal."} $$::jsonb,
  '["React","Supabase","Hugging Face API","TypeScript"]'::jsonb,
    '["Frontend","Edge Function","API Integration"]'::jsonb,
    'https://github.com/diegoparreira/chef-claude-ai',
    'https://chef-claud-ai.netlify.app/',
    false, true, 'personal',
    $$ [{"pt-BR":"Desenvolvedor Frontend","en":"Frontend Developer"}] $$::jsonb,
    $$ [{"pt-BR":"Integração com IA para geração de receitas","en":"AI integration for recipe generation"},{"pt-BR":"Função edge no Supabase","en":"Supabase edge function"},{"pt-BR":"Interface responsiva com alternância de idioma","en":"Responsive interface with language toggle"}] $$::jsonb,
    $$ [{"pt-BR":"Demonstração funcional de integração entre frontend e IA","en":"Functional demo of frontend–AI integration"}] $$::jsonb,
    '2024-05-10'::timestamptz
  ),
  (
    'van-life',
  $$ {"pt-BR":"Van Life","en":"Van Life"} $$::jsonb,
  $$ {"pt-BR":"Plataforma moderna para aluguel de vans criada em React e TypeScript, com autenticação Firebase, roteamento protegido e filtros dinâmicos via search params.","en":"A modern van rental platform built with React and TypeScript, featuring Firebase authentication, protected routes, and dynamic filtering via search params."} $$::jsonb,
  '["React","TypeScript","Firebase","Vite","MirageJS"]'::jsonb,
    '["Frontend","Authentication","Routing"]'::jsonb,
    'https://github.com/diegoparreira/van-life',
    'https://van-life-react-js.netlify.app/',
    false, true, 'personal',
    $$ [{"pt-BR":"Desenvolvedor Frontend","en":"Frontend Developer"}] $$::jsonb,
    $$ [{"pt-BR":"Autenticação com Firebase","en":"Firebase authentication"},{"pt-BR":"Roteamento avançado com rotas aninhadas","en":"Advanced routing with nested routes"},{"pt-BR":"Filtros dinâmicos com search params","en":"Dynamic filtering with search params"}] $$::jsonb,
    $$ [{"pt-BR":"Aplicação completa com simulação de API via MirageJS","en":"Full-featured app with MirageJS mock API"}] $$::jsonb,
    '2024-08-01'::timestamptz
  ),
  (
    'data-migration',
  $$ {"pt-BR":"Migração de Dados — NoSQL → SQL","en":"Data Migration — NoSQL → SQL"} $$::jsonb,
  $$ {"pt-BR":"Projeto de migração de dados entre bancos com paradigmas distintos (NoSQL → SQL) visando melhorar governança, rastreabilidade e performance em consultas analíticas e operacionais. A solução foi projetada para garantir integridade, consistência e disponibilidade durante a transição em um ambiente com alta criticidade.","en":"Data migration between databases of different paradigms, ensuring consistency, governance, and performance in a high-criticality environment."} $$::jsonb,
  '[]'::jsonb,
    '["Data Engineering","Database Design","ETL"]'::jsonb,
    NULL,
    NULL,
    true, false, 'corporate',
    $$ [{"pt-BR":"Engenheiro de Dados","en":"Data Engineer"},{"pt-BR":"Arquiteto de Solução","en":"Solution Architect"}] $$::jsonb,
    $$ [{"pt-BR":"Migração incremental com rollback seguro","en":"Incremental migration with safe rollback"},{"pt-BR":"Scripts ETL automatizados","en":"Automated ETL scripts"},{"pt-BR":"Monitoramento de integridade e desempenho","en":"Integrity and performance monitoring"}] $$::jsonb,
    $$ [{"pt-BR":"Zero downtime durante a transição","en":"Zero downtime during migration"},{"pt-BR":"Melhoria significativa na rastreabilidade","en":"Significant improvement in data traceability"}] $$::jsonb,
    '2024-09-15'::timestamptz
  ),
  (
    'billing-change',
  $$ {"pt-BR":"Plataforma de Billing — Novo Módulo de Pagamentos","en":"Billing Platform — New Payments Module"} $$::jsonb,
  $$ {"pt-BR":"Desenvolvimento e implementação de um novo módulo de billing para substituir uma plataforma legada, garantindo compatibilidade com o modelo de dados anterior, integração contínua com sistemas de pagamento e alta confiabilidade transacional.","en":"Development of a scalable new billing module compatible with legacy systems, featuring secure payment integrations and high transactional reliability."} $$::jsonb,
  '[]'::jsonb,
    '["Java","NestJS","Microservices","CI/CD"]'::jsonb,
    NULL,
    NULL,
    true, false, 'corporate',
    $$ [{"pt-BR":"Arquiteto de Solução","en":"Solution Architect"},{"pt-BR":"Desenvolvedor Backend","en":"Backend Developer"}] $$::jsonb,
    $$ [{"pt-BR":"Arquitetura de microserviços","en":"Microservices architecture"},{"pt-BR":"Integrações com provedores de pagamento","en":"Payment provider integrations"},{"pt-BR":"Pipelines CI/CD automatizados","en":"Automated CI/CD pipelines"}] $$::jsonb,
    $$ [{"pt-BR":"Redução de custos operacionais","en":"Reduced operational costs"},{"pt-BR":"Maior confiabilidade no processamento","en":"Higher reliability in processing"}] $$::jsonb,
    '2024-10-10'::timestamptz
  ),
  (
    'billing-refactor',
  $$ {"pt-BR":"Refatoração de Plugin de Pagamentos","en":"Payments Plugin Refactoring"} $$::jsonb,
  $$ {"pt-BR":"Refatoração completa de um plugin crítico de pagamentos originalmente construído em uma arquitetura monolítica Java, transformando-o em uma solução modular e distribuída, com foco em manutenção, escalabilidade e performance.","en":"Complete refactoring of a monolithic payment plugin into a modular distributed architecture, focusing on scalability and maintainability."} $$::jsonb,
  '[]'::jsonb,
    '["Java","NestJS","DDD","SOLID"]'::jsonb,
    NULL,
    NULL,
    true, false, 'corporate',
    $$ [{"pt-BR":"Arquiteto de Solução","en":"Solution Architect"},{"pt-BR":"Desenvolvedor Backend","en":"Backend Developer"}] $$::jsonb,
    $$ [{"pt-BR":"Aplicação de DDD e SOLID","en":"Applied DDD and SOLID principles"},{"pt-BR":"Logging estruturado e monitoramento","en":"Structured logging and monitoring"},{"pt-BR":"Isolamento de responsabilidades","en":"Responsibility isolation"}] $$::jsonb,
    $$ [{"pt-BR":"Maior estabilidade e rastreabilidade","en":"Improved stability and traceability"}] $$::jsonb,
    '2024-11-05'::timestamptz
  ),
  (
    'price-change',
  $$ {"pt-BR":"Solução Técnica para Alteração de Preços","en":"Technical Solution for Price Update"} $$::jsonb,
  $$ {"pt-BR":"Criação de uma solução técnica completa para alteração de preços em sistemas corporativos, cobrindo desde o design da arquitetura até a implementação e entrega antecipada. O objetivo era garantir segurança transacional, auditabilidade e controle de concorrência em atualizações sensíveis.","en":"Development of a robust solution for price updates with transactional control and audit history."} $$::jsonb,
  '[]'::jsonb,
    '["Java","REST API","Transaction Management"]'::jsonb,
    NULL,
    NULL,
    true, false, 'corporate',
    $$ [{"pt-BR":"Desenvolvedor Backend","en":"Backend Developer"},{"pt-BR":"Arquiteto de Solução","en":"Solution Architect"}] $$::jsonb,
    $$ [{"pt-BR":"Controle de concorrência e rollback","en":"Concurrency control and rollback"},{"pt-BR":"Endpoints seguros e auditáveis","en":"Secure and auditable endpoints"},{"pt-BR":"Histórico versionado de preços","en":"Versioned price history"}] $$::jsonb,
    $$ [{"pt-BR":"Processo automatizado e confiável","en":"Automated and reliable process"},{"pt-BR":"Entrega antecipada ao cronograma","en":"Delivered ahead of schedule"}] $$::jsonb,
    '2025-01-15'::timestamptz
  ),
  (
    'portfolio-frontend',
  $$ {"pt-BR":"Portfólio (Frontend)","en":"Portfolio Frontend"} $$::jsonb,
  $$ {"pt-BR":"Site de portfólio pessoal construído em React e TypeScript com Vite. Apresenta seções de projetos, certificações, suporte a i18n, carregadores esqueléticos e um carrossel de mídia para demos.","en":"Personal portfolio site built with React and TypeScript using Vite. Includes project and certifications sections, i18n support, skeleton loaders, and a lightweight media carousel for demos."} $$::jsonb,
  '["React","TypeScript","Vite","i18next","CSS"]'::jsonb,
    '["Frontend","UI/UX"]'::jsonb,
    'https://github.com/diegoparreira/portfolio-front',
    NULL,
    false, true, 'personal',
    $$ [{"pt-BR":"Desenvolvedor Frontend","en":"Frontend Developer"}] $$::jsonb,
    $$ [{"pt-BR":"Suporte a múltiplos idiomas (i18n)","en":"Multi-language support (i18n)"},{"pt-BR":"Skeleton loaders para melhor UX","en":"Skeleton loaders for better UX"},{"pt-BR":"Carrossel de mídia (imagens + vídeos)","en":"Media carousel (images + videos)"},{"pt-BR":"Layout responsivo e acessível","en":"Responsive and accessible layout"}] $$::jsonb,
    $$ [{"pt-BR":"Mostra projetos e habilidades","en":"Showcases projects and skills"},{"pt-BR":"Ambiente de teste para componentes e UX","en":"A testing ground for components and UX"}] $$::jsonb,
    '2025-11-04'::timestamptz
  )
ON CONFLICT (slug) DO UPDATE
  SET name = EXCLUDED.name,
    description = EXCLUDED.description,
      technologies = EXCLUDED.technologies,
      stack = EXCLUDED.stack,
      github_url = EXCLUDED.github_url,
      live_url = EXCLUDED.live_url,
      repo_private = EXCLUDED.repo_private,
      favorite = EXCLUDED.favorite,
      type = EXCLUDED.type,
      roles = EXCLUDED.roles,
      features = EXCLUDED.features,
      results = EXCLUDED.results,
      created_at = EXCLUDED.created_at;

-- Media rows (map local paths to storage prefix 'projects/<slug>/...')
-- Media rows (legacy approach): map local paths to storage prefix 'projects/<slug>/...'
-- We keep seeding into the existing `media` table for backward compatibility.
INSERT INTO media (project_id, bucket, path, filename, type, "order", is_public)
SELECT p.id, 'projects-media', concat('projects/', p.slug, '/screenshots/screenshot-01.png'), 'screenshot-01.png', 'screenshot', 1, true
FROM projects p
WHERE p.slug = 'chef-claude'
ON CONFLICT (bucket, path) DO NOTHING;

-- Example: insert thumb as media if desired (keeps source of truth in media table)
INSERT INTO media (project_id, bucket, path, filename, type, "order", is_public)
SELECT p.id, 'projects-media', concat('projects/', p.slug, '/thumb.png'), 'thumb.png', 'thumb', 0, true
FROM projects p
WHERE p.slug IN ('chef-claude','van-life','data-migration','billing-change','billing-refactor','price-change','portfolio-frontend')
ON CONFLICT (bucket, path) DO NOTHING;

-- Site content (hero)
INSERT INTO site_content (slug, locale, content)
VALUES
  ('hero','pt-BR',
    $$ {"header":"Olá, seja bem-vindx!","paragraph":"Me chamo Diego Parreira e sou arquiteto de software, desenvolvedor e apaixonado por tecnologia e o seu poder de transformação!","modal":{"title":"Um pouco mais sobre mim...","content":"### Me chamo Diego de Almeida Parreira, nascido em mar/1994 🐟.\n\n**Filho da Juceli e do Manoel, tenho uma irmã gêmea chamada Luara que é dentista 🦷.** Nascido em Campinas/SP 🌆, mas atualmente morando em Limeira com a minha gatinha Frida 🐈‍⬛ - sim, sou um ótimo \"pai de pet\"! **Minha paixão por tecnologia 👨‍💻 começou muito cedo** - sempre fui aquele curioso 🔍 que desmontava controles 🎮, aparelhos antigos 📻 e tudo mais só para ver como funcionavam. Aos 9 anos, já criava servidores para jogar MU e Tibia com amigos! ~~Na época liamos tutoriais em vez de ter vídeos no YouTube~~ 📚. Nem imaginava que aquilo era programação! Um amigo ainda me ensinou HTML básico 💻 - meus primeiros contatos com códigos.\n\n### Formação:\n\n🎓 Técnico em Administração na ETEC Bento Quirino  \n🎓 **Bacharel em Sistemas de Informação pela UNICAMP**\n\n### Atualmente:\n\n💼 Consultor de Arquitetura de Sistemas na Accenture  \n📐 Projeto, execução e gestão de desenvolvimento\n\n### Nas horas vagas:\n\n🎮 Jogador ávido de CS2  \n🎾 Tênis  \n🎸 Em busca de aprender violão  \n📚 Filosofia e literatura  \n🍽️ Explorar restaurantes e cozinhar coisas novas  \n✈️ Viajar e criar memórias  \n💖 Tempo com pessoas queridas\n\nAfinal, **experienciar a vida** 🌈 é o que me faz sentir vivo!"}} $$::jsonb
  ),
  ('hero','en',
    $$ {"header":"Hello, welcome!","paragraph":"My name is Diego Parreira and I'm a software architect, developer and passionate about technology and its transformative power!","modal":{"title":"A little about me...","content":"### My name is Diego de Almeida Parreira, born in March 1994 🐟.\n\n**Son of Juceli and Manoel, I have a twin sister named Luara who is a dentist 🦷.** Born in Campinas/SP 🌆, but currently living in Limeira with my cat Frida 🐈‍⬛ - yes, I'm a great \"pet parent\"! **My passion for technology 👨‍💻 started very early** - I was always that curious kid 🔍 who would take apart controllers 🎮, old devices 📻 and everything else just to see how they worked. At 9 years old, I was already creating servers to play MU and Tibia with friends! ~~Back then we read tutorials instead of having YouTube videos~~ 📚. I didn't even realize that was programming! A friend even taught me basic HTML 💻 - my first contacts with code.\n\n### Education:\n\n🎓 Technical Degree in Administration at ETEC Bento Quirino  \n🎓 **Bachelor in Information Systems at UNICAMP**\n\n### Currently:\n\n💼 Systems Architecture Consultant at Accenture  \n📐 Design, execution and development management\n\n### In my free time:\n\n🎮 Avid CS2 player  \n🎾 Tennis  \n🎸 Learning to play guitar  \n📚 Philosophy and literature  \n🍽️ Exploring restaurants and cooking new things  \n✈️ Traveling and creating memories  \n💖 Time with loved ones\n\nAfter all, **experiencing life** 🌈 is what makes me feel alive!"}} $$::jsonb
  )
ON CONFLICT (slug, locale) DO UPDATE
  SET content = EXCLUDED.content;
