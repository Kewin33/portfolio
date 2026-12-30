import type { CvSheet } from '@/lib/cvSheet';

/** What comes out when the CV page is printed (Ctrl P). Looks like the PDF, see .cv-print in globals.css. */
export default function CvPrint({ sheet }: { sheet: CvSheet }) {
  return (
    <div className="cv-print">
      <p className="cv-print-name">{sheet.name}</p>
      <p className="cv-print-center">
        {sheet.contact.map(({ label, href }, i) => <span key={href}>{i > 0 && ' | '}<a href={href}>{label}</a></span>)}
      </p>
      {sheet.sections.map((section) => (
        <section key={section.title}>
          <h2>{section.title}</h2>
          {section.entries.map((e) => (
            <div key={e.id} className="cv-print-entry">
              <div className="cv-print-row">
                <span><b>{e.href ? <a href={e.href}>{e.title}</a> : e.title}</b>{e.place && <i>, {e.place}</i>}{section.short && e.description && `: ${e.description}`}</span>
                <b>{e.dates}</b>
              </div>
              {e.description && !section.short && <ul><li>{e.description}</li></ul>}
            </div>
          ))}
        </section>
      ))}
      <section className="cv-print-entry">
        <h2>{sheet.skillsTitle}</h2>
        {sheet.skills.map(({ label, text }) => <p key={label}><b>{label}:</b> {text}</p>)}
      </section>
    </div>
  );
}
