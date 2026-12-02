import { skills } from "@/components/Skills";

// Everything the chat knows about Michal lives here.
// IMPORTANT: anything in this file can be shown to any visitor.
// Put only information you are happy to publish on the site:
// no phone number, home address, ID number or grades.

export const profile = {
  name: "Michal Taflevich",
  title: "Computer Science Student",
  about:
    "I am a third-year Computer Science student at HIT (Holon Institute of Technology) who " +
    "loves building for the web. I enjoy turning ideas into websites and apps that feel smooth, " +
    "intuitive and genuinely fun to use. My studies gave me a solid foundation in operating " +
    "systems, networking and databases, and I have worked with Python, SQL, C and C++. I am " +
    "also curious about what happens behind the scenes, from cloud infrastructure to keeping " +
    "systems running reliably. Right now I am working on my first personal projects, and this " +
    "website is one of them.",
  education: "Third-year B.Sc. student in Computer Science at HIT (Holon Institute of Technology)",
  // Taken from the Skills section, so the site and the chat always agree.
  skills: skills.map((skill) => skill.name),
  interests: "Full-stack development: both frontend and backend",
  lookingFor: "A student position",
  projects: [
    "This portfolio website (Next.js, React, TypeScript, Tailwind CSS)",
    "Cost Manager: a website for managing expenses (in development)",
    "Smart Parking: a smart parking system (in development)",
    "Machine Learning: a machine learning project",
    "Client Server: a client-server project",
  ],
  github: "https://github.com/michaltap2003-sketch",
  linkedin: "https://www.linkedin.com/in/michal-taflevich-a15a5244a/",
};
