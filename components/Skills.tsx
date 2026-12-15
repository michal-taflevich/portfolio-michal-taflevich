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
import SectionHeading from "@/components/SectionHeading";
import { type SkillName, skillNames } from "@/lib/skills";

type Skill = {
  name: SkillName;
  Icon: IconType;
};

// The icon for each skill. The skill names live in lib/skills.ts;
// TypeScript reports an error here if a name there has no icon.
const icons: Record<SkillName, IconType> = {
  HTML: FaHtml5,
  JavaScript: FaSquareJs,
  React: FaReact,
  "Node.js": FaNodeJs,
  Python: FaPython,
  C: LuCode,
  "C++": SiCplusplus,
  SQL: FaDatabase,
  Linux: FaLinux,
  GitHub: FaGithub,
  "VS Code": LuCodeXml,
  Networking: FaSitemap,
};

export const skills: Skill[] = skillNames.map((name) => ({ name, Icon: icons[name] }));

export default function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="w-full scroll-mt-28 bg-band px-6 pt-22 pb-24 sm:scroll-mt-24 sm:px-8"
    >
      <SectionHeading id="skills-heading">
        Skills &amp; <em>tools</em>
      </SectionHeading>

      {/* gap-y is larger than the tooltip height so a tooltip never covers the row above */}
      <ul className="mx-auto mt-16 flex max-w-[760px] flex-wrap justify-center gap-x-10 gap-y-14 sm:gap-x-[52px]">
        {skills.map(({ name, Icon }) => (
          <li key={name}>
            {/* tabIndex lets keyboard users (and a tap on phones) focus the icon to see its name */}
            <span
              tabIndex={0}
              className="group relative flex rounded-md text-ink transition-colors duration-200 outline-none hover:text-accent focus:text-accent focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Icon
                aria-hidden="true"
                className="size-11 transition-transform duration-200 group-hover:scale-110 group-focus:scale-110"
              />
              {/* The name: hidden until hover or focus, but always readable by screen readers */}
              <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 rounded-md bg-ink px-2.5 py-1 text-xs font-medium tracking-wide whitespace-nowrap text-page opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus:opacity-100">
                {name}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
