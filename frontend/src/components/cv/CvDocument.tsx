import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvSheet } from '@/lib/cvSheet';

const INK = '#111827';
const BLUE = '#1e3a8a';
const styles = StyleSheet.create({
  page: { padding: '28 46 26', fontFamily: 'Times-Roman', fontSize: 9.7, lineHeight: 1.2, color: INK },
  name: { fontFamily: 'Times-Bold', fontSize: 21, lineHeight: 1.2, textAlign: 'center' },
  contact: { marginTop: 3, flexDirection: 'row', justifyContent: 'center' },
  divider: { marginHorizontal: 6, color: '#6b7280' },
  link: { color: BLUE, textDecoration: 'none' },
  heading: { marginTop: 7, marginBottom: 2.5, paddingBottom: 1, borderBottom: `0.75 solid ${INK}`, fontFamily: 'Times-Bold', fontSize: 11.5, textTransform: 'uppercase' },
  entry: { marginBottom: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { flex: 1, paddingRight: 12 },
  bold: { fontFamily: 'Times-Bold' },
  italic: { fontFamily: 'Times-Italic' },
  bullet: { width: 9, marginLeft: 5 },
  text: { flex: 1 },
  foot: { position: 'absolute', bottom: 11, left: 46, right: 46, textAlign: 'right', fontSize: 8, color: '#6b7280' },
});

/** The CV as a PDF. CvPrint shows the same sheet when the page itself is printed. */
export default function CvDocument({ sheet, locale }: { sheet: CvSheet; locale: string }) {
  return (
    <Document title={`${sheet.name}, ${sheet.title}`} author={sheet.name} language={locale}>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{sheet.name}</Text>
        <View style={styles.contact}>
          {sheet.contact.map(({ label, href }, i) => (
            <View key={href} style={styles.row}>
              {i > 0 && <Text style={styles.divider}>|</Text>}
              <Link style={styles.link} src={href}>{label}</Link>
            </View>
          ))}
        </View>
        {sheet.sections.map((section) => (
          <View key={section.title}>
            {/* A heading never stays behind alone, an entry is never cut in two. */}
            <Text style={styles.heading} minPresenceAhead={40}>{section.title}</Text>
            {section.entries.map((e) => (
              <View key={e.id} style={styles.entry} wrap={false}>
                <View style={styles.row}>
                  <Text style={styles.title}>
                    {e.href ? <Link style={[styles.link, styles.bold]} src={e.href}>{e.title}</Link> : <Text style={styles.bold}>{e.title}</Text>}
                    {e.place ? <Text style={styles.italic}>{`, ${e.place}`}</Text> : null}
                    {section.short && e.description ? `: ${e.description}` : null}
                  </Text>
                  <Text style={styles.bold}>{e.dates}</Text>
                </View>
                {e.description && !section.short ? <View style={styles.row}><Text style={styles.bullet}>•</Text><Text style={styles.text}>{e.description}</Text></View> : null}
              </View>
            ))}
          </View>
        ))}
        <View wrap={false}>
          <Text style={styles.heading}>{sheet.skillsTitle}</Text>
          {sheet.skills.map(({ label, text }) => <Text key={label}><Text style={styles.bold}>{label}: </Text>{text}</Text>)}
        </View>
        <Text style={styles.foot} fixed render={({ pageNumber, totalPages }) => (totalPages > 1 ? `${pageNumber} / ${totalPages}` : '')} />
      </Page>
    </Document>
  );
}
