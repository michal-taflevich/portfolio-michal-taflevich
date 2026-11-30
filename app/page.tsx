import Skills from "@/components/Skills";

export default function Home() {
  return (
    <main
      id="home"
      className="scroll-mt-16 flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-24 font-sans dark:bg-black"
    >
      <h1 className="text-4xl font-semibold tracking-tight text-black sm:text-5xl dark:text-zinc-50">
        Michal Taflevich
      </h1>
      <p className="mt-4 text-lg text-zinc-600 sm:text-xl dark:text-zinc-400">
        Computer Science Student
      </p>

      <section
        id="about"
        aria-labelledby="about-heading"
        className="scroll-mt-20 mt-16 w-full max-w-2xl"
      >
        <h2
          id="about-heading"
          className="text-center text-2xl font-semibold tracking-tight text-black dark:text-zinc-50"
        >
          About Me
        </h2>
        <p className="mt-4 text-base leading-7 text-zinc-600 sm:text-lg sm:leading-8 dark:text-zinc-400">
          I am a third-year Computer Science student at HIT (Holon Institute of Technology) who
          loves building for the web. I enjoy turning ideas into websites and apps that feel smooth,
          intuitive and genuinely fun to use. My studies gave me a solid foundation in operating
          systems, networking and databases, and I have worked with Python, SQL, C and C++. I am
          also curious about what happens behind the scenes, from cloud infrastructure to keeping
          systems running reliably. Right now I am working on my first personal projects, and this
          website is one of them.
        </p>
      </section>

      <Skills />
    </main>
  );
}
