import type { IconType } from "react-icons";
import {
  FaDatabase,
  FaGithub,
  FaHtml5,
  FaLinux,
  FaNodeJs,
  FaPython,
  FaReact,
  FaSitemap,
  FaSquareJs,
} from "react-icons/fa6";
import { LuCode, LuCodeXml } from "react-icons/lu";
import { SiCplusplus } from "react-icons/si";

type Skill = {
  name: string;
  Icon: IconType;
};

// To add a skill, add one line here.
export const skills: Skill[] = [
  { name: "HTML", Icon: FaHtml5 },
  { name: "JavaScript", Icon: FaSquareJs },
  { name: "React", Icon: FaReact },
  { name: "Node.js", Icon: FaNodeJs },
  { name: "Python", Icon: FaPython },
  { name: "C", Icon: LuCode },
  { name: "C++", Icon: SiCplusplus },
  { name: "SQL", Icon: FaDatabase },
  { name: "Linux", Icon: FaLinux },
  { name: "GitHub", Icon: FaGithub },
  { name: "VS Code", Icon: LuCodeXml },
  { name: "Networking", Icon: FaSitemap },
];

export default function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-20 mt-16 w-full max-w-2xl"
    >
      <h2
        id="skills-heading"
        className="text-center text-2xl font-semibold tracking-tight text-black dark:text-zinc-50"
      >
        Skills
      </h2>

      {/* gap-y is larger than the tooltip height so a tooltip never covers the row above */}
      <ul className="mt-12 flex flex-wrap justify-center gap-x-8 gap-y-14 sm:gap-x-10">
        {skills.map(({ name, Icon }) => (
          <li key={name}>
            {/* tabIndex lets keyboard users (and a tap on phones) focus the icon to see its name */}
            <span
              tabIndex={0}
              className="group relative flex rounded-md text-zinc-800 outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:text-zinc-100"
            >
              <Icon
                aria-hidden="true"
                className="size-12 transition-transform duration-200 group-hover:scale-110 group-focus:scale-110"
              />
              {/* The name: hidden until hover or focus, but always readable by screen readers */}
              <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded bg-zinc-900 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus:opacity-100 dark:bg-zinc-100 dark:text-zinc-900">
                {name}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
