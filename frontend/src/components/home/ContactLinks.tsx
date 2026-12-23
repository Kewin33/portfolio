import { Github, Linkedin, Mail } from 'lucide-react';

const CONTACT = [
  ['https://github.com/kewin33', 'GitHub', Github],
  ['https://www.linkedin.com/in/alexander-chen-021562372/', 'LinkedIn', Linkedin],
  ['mailto:qingzhi1002@gmail.com', 'E-Mail', Mail],
] as const;

export default function ContactLinks() {
  return (
    <span className="-ml-2.5 flex">
      {CONTACT.map(([href, name, Icon]) => (
        <a key={name} href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })} aria-label={name} className="flex h-12 w-12 items-center justify-center rounded-full text-slate-600 transition-colors hover:text-blue-700 dark:text-teal-100 dark:hover:text-white">
          <Icon size={26} />
        </a>
      ))}
    </span>
  );
}
