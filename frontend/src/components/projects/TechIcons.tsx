import Image from 'next/image';
import { isLogo, techLabel, techTone } from '@/lib/techLabel';

/** With words: every tool as a label. Without: the logos and the first few names, for cards. */
export function TechIcons({ skills, words = false }: { skills: string[]; words?: boolean }) {
  const logos = skills.filter(isLogo);
  const names = skills.filter((s) => !isLogo(s));
  const shown = words ? names : names.slice(0, 3);
  return (
    <span className={`flex flex-wrap items-center ${words ? 'gap-2.5' : 'gap-2'}`}>
      {logos.map((src) => (
        <span key={src} title={techLabel(src)} className={words ? 'inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-sm dark:bg-slate-800' : 'mr-1'}>
          <Image src={src} alt={words ? '' : techLabel(src)} width={22} height={22} className={`h-[22px] w-[22px] ${techTone(src)}`} />
          {words && techLabel(src)}
        </span>
      ))}
      {shown.map((name) => (
        <span key={name} className={`rounded-full bg-slate-100 dark:bg-slate-800 ${words ? 'px-3 py-1.5 text-sm' : 'px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200'}`}>{name}</span>
      ))}
      {names.length > shown.length && <span className="text-xs font-medium text-slate-600 dark:text-slate-300">+{names.length - shown.length}</span>}
    </span>
  );
}
