import { Document, Link, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import type { CvEntry } from '@/lib/cv';

const BLUE = '#1d4ed8';
const styles = StyleSheet.create({
  page: { padding: '34 44 30', fontFamily: 'Helvetica', fontSize: 9, lineHeight: 1.35, color: '#0f172a' },
  name: { fontFamily: 'Helvetica-Bold', fontSize: 23, lineHeight: 1.15 },
  profile: { marginTop: 5, color: '#334155', fontSize: 9.5 },
  contact: { marginTop: 7, flexDirection: 'row', gap: 14 },
  link: { color: BLUE, textDecoration: 'none' },
  section: { marginTop: 11 },
  heading: { fontFamily: 'Helvetica-Bold', fontSize: 11.5, color: BLUE, borderBottom: '0.75 solid #cbd5e1', paddingBottom: 2, marginBottom: 5 },
  row: { flexDirection: 'row', marginBottom: 4.5 },
  dates: { width: 104, color: '#475569' },
  body: { flex: 1 },
  bold: { fontFamily: 'Helvetica-Bold' },
  muted: { color: '#475569' },
});

type Props = {
  title: string;
  profile: string;
  sections: { title: string; entries: CvEntry[] }[];
  extras: [string, string][];
  site: string;
};

/** Without a phone number on purpose: the file is public. */
export default function CvDocument({ title, profile, sections, extras, site }: Props) {
  return (
    <Document title={title} author="Alexander Chen">
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>Alexander (Qingzhi) Chen</Text>
        <Text style={styles.profile}>{profile}</Text>
        <View style={styles.contact}>
          <Link style={styles.link} src="mailto:qingzhi1002@gmail.com">qingzhi1002@gmail.com</Link>
          <Link style={styles.link} src="https://github.com/kewin33">github.com/kewin33</Link>
          <Link style={styles.link} src="https://www.linkedin.com/in/alexander-chen-021562372/">LinkedIn</Link>
          <Link style={styles.link} src={site}>{site.replace('https://', '').replace(/\/(de|en)$/, '')}</Link>
        </View>
        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.heading} minPresenceAhead={40}>{section.title}</Text>
            {section.entries.map((e) => (
              <View key={e.id} style={styles.row} wrap={false}>
                <Text style={styles.dates}>{e.dates}</Text>
                <View style={styles.body}>
                  <Text><Text style={styles.bold}>{e.title}</Text>{e.place ? `, ${e.place}` : ''}</Text>
                  {e.description ? <Text style={styles.muted}>{e.description}</Text> : null}
                </View>
              </View>
            ))}
          </View>
        ))}
        <View style={styles.section} wrap={false}>
          {extras.map(([label, text]) => (
            <View key={label} style={styles.row}>
              <Text style={[styles.dates, styles.bold]}>{label}</Text>
              <Text style={styles.body}>{text}</Text>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}
