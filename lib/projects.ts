// The projects shown in the Projects section of the site.
// Plain data only (no React or icons), so server code can use it too.
// The facts come from each project's GitHub README.
// To add a project, add it to this list.

export type Project = {
  title: string;
  description: string;
  tech: string[];
  // The project's GitHub repository.
  repo: string;
  // Who built it. Leave out for a solo project.
  team?: string;
  // true = still being built: the card shows an "In development" badge.
  inDevelopment?: boolean;
};

export const projects: Project[] = [
  {
    title: "Smart Parking System",
    description:
      "A full-stack web app for finding, reserving and managing parking spots in real time. " +
      "My final-year Computer Science project, where I build the frontend.",
    tech: ["React", "Vite", "Tailwind CSS"],
    repo: "https://github.com/Smart-Parking-CS-Project/smart-parking-system",
    team: "Team project",
    inDevelopment: true,
  },
  {
    title: "Cost Manager",
    description:
      "A full-stack personal expense manager: track costs by category, set monthly budgets, " +
      "convert between ILS, USD, EUR and GBP, and export monthly and yearly reports to Excel " +
      "and PDF.",
    tech: ["React", "Node.js", "Express", "MongoDB"],
    repo: "https://github.com/ofiravivi1/cost-manager-project",
    team: "Team of 3",
    inDevelopment: true,
  },
  {
    title: "Emotion Classification in Text",
    description:
      "A machine learning model that classifies short texts into six emotions, using " +
      "Multinomial Naive Bayes with N-grams and Grid Search with 5-fold cross-validation. " +
      "Reached a macro F1 score of 0.73.",
    tech: ["Python", "Jupyter", "Google Colab"],
    repo: "https://github.com/michal-taflevich/Machine-Learning",
    team: "Team of 3",
  },
  {
    title: "Multi-Client Chat & TCP/IP Analysis",
    description:
      "A TCP chat built with sockets only: a multi-threaded server, private messages and a " +
      "Tkinter GUI client, plus a Wireshark analysis of the traffic from the TCP handshake to " +
      "the network layer.",
    tech: ["Python", "Sockets", "Multi-threading", "Tkinter", "Wireshark"],
    repo: "https://github.com/michal-taflevich/Computer-Networks-Project",
    team: "Team of 2",
  },
  {
    title: "This Portfolio",
    description:
      "The site you are on: a personal portfolio with light and dark themes and an AI chat " +
      "that answers questions about me.",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    repo: "https://github.com/michal-taflevich/portfolio-michal-taflevich",
  },
];
