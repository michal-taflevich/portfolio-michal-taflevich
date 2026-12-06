// The skills shown in the Skills section of the site, and told to the chat.
// Plain data only (no React or icons), so the chat's server code can use it too.
// To add a skill, add its name here and its icon in components/Skills.tsx.
export const skillNames = [
  "HTML",
  "JavaScript",
  "React",
  "Node.js",
  "Python",
  "C",
  "C++",
  "SQL",
  "Linux",
  "GitHub",
  "VS Code",
  "Networking",
] as const;

export type SkillName = (typeof skillNames)[number];
