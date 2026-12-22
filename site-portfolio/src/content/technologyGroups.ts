import { learningTools, openaiArtwork } from './learning';

// Brand names and editorial order are shared across all locales.
// Related products use the parent mark when no dedicated local icon is available.
type Technology = { name: string } & (
  { logo: string; darkLogo?: string } | { mark: string } | { textOnly: string }
);

// Keep the approved artwork and text-only identities in sync with Learning.
const aiTools = learningTools.map((tool) => {
  const name = tool.id === 'codex' ? 'OpenAI Codex' : tool.name;
  return 'light' in tool
    ? { name, logo: tool.light, darkLogo: tool.dark }
    : { name, textOnly: tool.id };
});

export const technologyGroups = [
  {
    id: 'languages',
    items: [
      { name: 'Java', logo: 'java' },
      { name: 'Python', logo: 'python' },
      { name: 'C', logo: 'c' },
      { name: 'C++', logo: 'cplusplus' },
      { name: 'C#', logo: 'csharp' },
      { name: 'JavaScript', logo: 'javascript' },
      { name: 'TypeScript', logo: 'typescript' },
      { name: 'SQL', mark: 'SQL' },
    ],
  },
  {
    id: 'frontend',
    items: [
      { name: 'React', logo: 'react' },
      { name: 'React Router', logo: 'reactrouter' },
      { name: 'TanStack Query', logo: 'reactquery' },
      { name: 'PrimeReact', logo: 'primereact' },
      { name: 'HTML', logo: 'html5' },
      { name: 'CSS', logo: 'css3' },
      { name: 'SVG', logo: 'svg' },
      { name: 'Vite', logo: 'vitejs' },
      { name: 'Axios', logo: 'axios' },
    ],
  },
  {
    id: 'backend',
    items: [
      { name: 'Spring Boot', logo: 'springboot' },
      { name: 'Spring MVC', logo: 'spring' },
      { name: 'Spring Security', logo: 'springsecurity' },
      { name: 'Spring Data JPA', logo: 'spring' },
      { name: 'JPA', logo: 'java' },
      { name: 'Thymeleaf', logo: 'thymeleaf' },
      { name: 'JavaFX', logo: 'java' },
      { name: 'Swing', logo: 'java' },
    ],
  },
  {
    id: 'databases',
    items: [
      { name: 'PostgreSQL', logo: 'postgresql' },
      { name: 'MySQL', logo: 'mysql' },
      { name: 'SQL Server', logo: 'sqlserver' },
      { name: 'Supabase', logo: 'supabase' },
      { name: 'pgAdmin', logo: 'postgresql' },
      { name: 'MySQL Workbench', logo: 'mysql' },
      { name: 'SQL Server Management Studio', logo: 'sqlserver' },
    ],
  },
  {
    id: 'automation',
    items: [
      { name: 'pandas', logo: 'pandas' },
      { name: 'Excel', mark: 'Excel' },
      { name: 'LangChain', logo: 'langchain' },
      { name: 'ChatGPT (GPT)', logo: openaiArtwork.light, darkLogo: openaiArtwork.dark },
      ...aiTools,
      { name: 'Grok', textOnly: 'grok' },
    ],
  },
  {
    id: 'infrastructure',
    items: [
      { name: 'Git', logo: 'git' },
      { name: 'GitHub', logo: 'github' },
      { name: 'GitHub Actions', logo: 'githubactions' },
      { name: 'GitHub Pages', logo: 'githubpages' },
      { name: 'Cloudflare Pages', logo: 'cloudflarepages' },
      { name: 'Docker', logo: 'docker' },
      { name: 'Docker Compose', logo: 'docker' },
      { name: 'GHCR', logo: 'github' },
      { name: 'Portainer', logo: 'portainer' },
      { name: 'Maven', logo: 'maven' },
      { name: 'Node.js', logo: 'nodejs' },
      { name: 'npm', logo: 'npm' },
      { name: 'Linux', logo: 'linux' },
      { name: 'Bash', logo: 'bash' },
      { name: 'PowerShell', logo: 'powershell' },
      { name: 'Cisco Packet Tracer', mark: 'PT' },
    ],
  },
  {
    id: 'quality',
    items: [
      { name: 'JUnit', logo: 'junit' },
      { name: 'Vitest', logo: 'vitest' },
      { name: 'ESLint', logo: 'eslint' },
      { name: 'Postman', logo: 'postman' },
    ],
  },
  {
    id: 'design',
    items: [
      { name: 'Figma', logo: 'figma' },
      { name: 'Trello', logo: 'trello' },
      { name: 'UML', logo: 'uml' },
      { name: 'BPMN', mark: 'BPMN' },
      { name: 'VS Code', logo: 'vscode' },
      { name: 'IntelliJ IDEA', logo: 'intellij' },
    ],
  },
  {
    id: 'formats',
    items: [
      { name: 'JSON', logo: 'json' },
      { name: 'XML', logo: 'xml' },
      { name: 'Markdown', logo: 'markdown' },
    ],
  },
] as const satisfies readonly { id: string; items: readonly Technology[] }[];
