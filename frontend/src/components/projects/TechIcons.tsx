import Image from 'next/image';
import { techLabel, techTone } from '@/lib/techLabel';

export function TechIcons({ skills, words = false }: { skills: string[]; words?: boolean }) {
  return (
    <span className="flex flex-wrap items-center gap-3">
      {skills.map((src) => (
        <span key={src} title={techLabel(src)} className={words ? 'inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-sm dark:bg-slate-800' : ''}>
          <Image src={src} alt={words ? '' : techLabel(src)} width={22} height={22} className={`h-[22px] w-[22px] ${techTone(src)}`} />
          {words && techLabel(src)}
        </span>
      ))}
    </span>
  );
}
