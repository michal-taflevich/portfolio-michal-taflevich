import Image from "next/image";
import AskYourAi from "@/components/AskYourAi";
import Chat from "@/components/Chat";
import Contact from "@/components/Contact";
import Ornament from "@/components/Ornament";
import Projects from "@/components/Projects";
import SectionHeading from "@/components/SectionHeading";
import Skills from "@/components/Skills";
import { profile } from "@/lib/chat/profile";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <section
        id="home"
        className="mx-auto flex w-full max-w-[1120px] scroll-mt-28 items-center justify-between gap-x-5 px-6 pt-12 pb-24 sm:gap-x-10 lg:gap-x-16 sm:scroll-mt-24 sm:px-8 sm:pt-22 sm:pb-28"
      >
        <div className="min-w-0 flex-1">
          <p className="rise text-sm tracking-[0.2em] text-accent uppercase">
            <span>{profile.title}</span> · <span>{profile.location.split(",")[0]}</span>
          </p>
          <h1 className="mt-6 -ms-[0.1em] font-serif text-5xl leading-[1.05] font-medium tracking-tight sm:text-[80px]">
            {/* Each name is "written" in turn; the padding keeps the letters from being clipped. */}
            <span className="write inline-block px-[0.1em] py-[0.06em]">Michal</span>{" "}
            <em className="write inline-block py-[0.06em] ps-[0.04em] pe-[0.14em] text-accent [animation-delay:1.1s]">
              Taflevich
            </em>
          </h1>
          <p className="rise mt-7 max-w-[500px] text-lg leading-[1.7] font-light text-body [animation-delay:1.7s] sm:text-[19px]">
            I build websites and apps that feel smooth, intuitive and genuinely pleasant to use,
            with a growing love for what happens behind the scenes.
          </p>
          <div className="rise mt-10 flex flex-wrap gap-4 text-sm tracking-[0.1em] uppercase [animation-delay:1.9s]">
            <a
              href="#projects"
              className="rounded-full bg-ink px-7 py-4 text-page transition-opacity hover:opacity-85"
            >
              View my work
            </a>
            <a
              href="#contact"
              className="rounded-full border border-ink px-7 py-[15px] transition-colors hover:border-accent hover:text-accent"
            >
              Get in touch
            </a>
          </div>
        </div>

        {/* The photo in an arch, with a thin outline offset behind it.
            It sits beside the text at every width, smaller on phones and tablets. */}
        <div className="rise relative shrink-0 [animation-delay:0.2s] lg:mr-20">
          <div
            aria-hidden="true"
            className="absolute -top-3 right-3 bottom-3 -left-3 rounded-t-[200px] rounded-b-xl border border-frame max-sm:-top-1.5 max-sm:right-1.5 max-sm:bottom-1.5 max-sm:-left-1.5"
          />
          <Image
            src="/michal.jpg"
            alt="Michal Taflevich"
            width={220}
            height={280}
            loading="eager"
            className="relative h-[140px] w-[110px] rounded-t-[200px] rounded-b-xl object-cover sm:h-[220px] sm:w-[173px] lg:h-[280px] lg:w-[220px]"
          />
        </div>
      </section>

      <Ornament lineWidth="w-[120px]" lineClassName="bg-line" />

      <section
        id="about"
        aria-labelledby="about-heading"
        className="mx-auto w-full max-w-[820px] scroll-mt-28 px-6 pt-20 pb-24 text-center sm:scroll-mt-24 sm:px-8"
      >
        <SectionHeading id="about-heading">
          About <em>me</em>
        </SectionHeading>
        <p className="mt-9 text-lg leading-[1.85] font-light text-body">{profile.about}</p>
      </section>

      <Skills />

      <Projects />

      <AskYourAi />

      <Contact />

      <Chat />
    </main>
  );
}
