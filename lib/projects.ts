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
  // The project itself, live on the web. Leave out if there is none.
  site?: string;
  // A page where visitors can try the project. Leave out if there is none.
  demo?: string;
  // A video that plays when the link opens. Put the file in public/ and use its full address,
  // because AI apps get this link too. Leave out if there is none.
  video?: string;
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
    team: "Team of 5 students, guided by a mentor",
    inDevelopment: true,
  },
  {
    title: "Cost Manager",
    description:
      "A personal expense manager that runs entirely in the browser: add costs by category, " +
      "convert between ILS, USD, EUR and GBP, and see a monthly report, a pie chart by category " +
      "and a bar chart of the whole year.",
    tech: ["React", "MUI", "Vite"],
    repo: "https://github.com/ofiravivi1/cost-manager-project",
    site: "https://cost-manager-project.netlify.app/",
    team: "Team of 2 · Client-Side Development course",
  },
  {
    title: "Emotion Classification in Text",
    description:
      "A machine learning model that classifies short texts into six emotions, using " +
      "Multinomial Naive Bayes written from scratch and Grid Search with 5-fold " +
      "cross-validation. Reached a macro F1 score of 0.77.",
    tech: ["Python", "Jupyter", "Google Colab"],
    repo: "https://github.com/michal-taflevich/Machine-Learning",
    demo: "https://michal-taflevich.github.io/Machine-Learning/demo/",
    team: "Team of 3 · Machine Learning course",
  },
  {
    title: "Multi-Client Chat & TCP/IP Analysis",
    description:
      "A TCP chat built with sockets only: a multi-threaded server, private messages and a " +
      "Tkinter GUI client, plus a Wireshark analysis of the traffic from the TCP handshake to " +
      "the network layer.",
    tech: ["Python", "Sockets", "Multi-threading", "Tkinter", "Wireshark"],
    repo: "https://github.com/michal-taflevich/Computer-Networks-Project",
    video: "https://portfolio-michal-taflevich.vercel.app/chat-video.mp4",
    team: "Team of 2 · Computer Networks course",
  },
];
