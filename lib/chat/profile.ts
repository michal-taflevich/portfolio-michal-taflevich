import { skillNames } from "@/lib/skills";

// Everything the chat knows about Michal lives here.
// IMPORTANT: anything in this file can be shown to any visitor.
// Put only information you are happy to publish on the site:
// no phone number, home address, ID number or grades.
// The email is here on purpose: Michal chose to share it for contact.

// Skills from the resume that are not (yet) icons in the Skills section.
const moreSkills = ["Java", "CSS", "Tailwind CSS", "Vite", "Express", "Postman"];

export const profile = {
  name: "Michal Taflevich",
  title: "Computer Science Student",
  about:
    "I am a Computer Science student at HIT (Holon Institute of Technology) who " +
    "loves building for the web. I enjoy turning ideas into websites and apps that feel smooth, " +
    "intuitive and genuinely fun to use. My studies gave me a solid foundation in operating " +
    "systems, networking and databases, and I have worked with Python, SQL, C and C++. I am " +
    "also curious about what happens behind the scenes, from cloud infrastructure to keeping " +
    "systems running reliably. Right now I am working on my first personal projects, and this " +
    "website is one of them.",
  location: "Tel Aviv, Israel",
  education: [
    "B.Sc. in Computer Science, HIT (Holon Institute of Technology), 2024-2027",
    "Full matriculation with honors, Ironi Tet High School, 2021",
  ],
  // The Skills section of the site, plus the extra skills above.
  skills: [...skillNames, ...moreSkills],
  languages: ["Hebrew (native)", "English (good)"],
  strengths: ["Thorough", "Fast learner", "Calm under pressure", "Team leadership"],
  interests: "Full-stack development: both frontend and backend",
  lookingFor: "A student developer position in Backend or Full Stack",
  projects: [
    "Smart Parking (in development): a full-stack system that shows available and occupied " +
      "parking spots in real time from sensor data, built at Paltak by a team of five " +
      "students guided by a mentor. Michal develops the frontend (React, Vite, Tailwind CSS) " +
      "in sprints, with Git.",
    "Cost Manager: the final project of the Client-Side Development course, built by a team " +
      "of two. A React expense manager (with MUI and Vite) that runs entirely in the browser " +
      "(no server and no user accounts): add costs by category, convert between ILS, USD, EUR " +
      "and GBP, and see a monthly report, a pie chart by category and a bar chart of the " +
      "whole year. Live at https://cost-manager-project.netlify.app/",
    "Emotion Classification in Text: a machine learning model in Python that classifies " +
      "short texts into six emotions (team of three), including text processing, model " +
      "tuning and evaluation.",
    "Multi-Client Chat App: a TCP chat in Python (team of two) with a multi-threaded server " +
      "and a Tkinter GUI client, plus a Wireshark analysis from the TCP handshake to the " +
      "network layer.",
    "This portfolio website: built with Next.js, React, TypeScript and Tailwind CSS.",
  ],
  experience: [
    "Security Control Center Operator and Shift Supervisor, First International Bank of " +
      "Israel, 2023-2025: monitored sensors and cameras, managed emergencies and dispatched " +
      "emergency services; led the shift team and trained and certified new employees; " +
      "selected as the department's Outstanding Employee.",
    "Observer, Combat Intelligence Collection Corps (IDF military service), 2021-2023: " +
      "continuous sector monitoring with close attention to detail, round-the-clock shifts; " +
      "discharged as Sergeant.",
    "Snack Bar Shift Supervisor, Rav-Hen Cinema, 2021: managed shifts and customer service " +
      "in a busy environment.",
  ],
  github: "https://github.com/michal-taflevich",
  linkedin: "https://www.linkedin.com/in/michal-taflevich-a15a5244a/",
  email: "michaltap2003@gmail.com",
};
