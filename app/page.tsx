import Chat from "@/components/Chat";
import Contact from "@/components/Contact";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import { profile } from "@/lib/chat/profile";

export default function Home() {
  return (
    <main
      id="home"
      className="scroll-mt-16 flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-24 font-sans dark:bg-black"
    >
      <h1 className="text-4xl font-semibold tracking-tight text-black sm:text-5xl dark:text-zinc-50">
        {profile.name}
      </h1>
      <p className="mt-4 text-lg text-zinc-600 sm:text-xl dark:text-zinc-400">{profile.title}</p>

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
          {profile.about}
        </p>
      </section>

      <Skills />

      <Projects />

      <Contact />

      <Chat />
    </main>
  );
}
