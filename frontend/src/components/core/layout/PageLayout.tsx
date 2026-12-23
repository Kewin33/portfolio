import SectionHeader from '@/components/content/SectionHeader';

/** Frame of every page except the home page: same width, same heading, same entrance. */
export default function PageLayout({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="page-enter mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:px-10 md:py-14">
      <SectionHeader title={title} subtitle={subtitle} />
      <div className="space-y-12">{children}</div>
    </div>
  );
}
