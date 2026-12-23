import Reveal from '@/components/ui/Reveal';

const TONES = {
  plain: 'bg-white dark:bg-slate-900',
  soft: 'bg-gradient-to-b from-blue-50 via-slate-100 to-slate-200 dark:from-teal-950 dark:via-teal-900 dark:to-slate-950',
  calm: 'bg-gradient-to-b from-slate-100 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950',
};

export default function Section({ id, title, text, tone = 'plain', children }: {
  id?: string;
  title: string;
  text?: string;
  tone?: keyof typeof TONES;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={`scroll-mt-14 px-6 py-20 md:px-10 md:py-28 ${TONES[tone]}`}>
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <h2 className="text-4xl font-bold leading-tight text-blue-700 dark:text-teal-200 md:text-[42px]">{title}</h2>
          {text && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-700 dark:text-slate-200">{text}</p>}
        </Reveal>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}
