import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Font,
} from '@react-pdf/renderer';

// Register font so we can measure width
Font.register({
  family: "Helvetica",
  fonts: [{ src: "/fonts/Helvetica.ttf" }]
});

// ---------------- STYLES ----------------
const styles = StyleSheet.create({
  page: {
    padding: 35,
    fontSize: 13,
    fontFamily: 'Helvetica',
    lineHeight: 1.5,
  },

  headerImage: {
    width: '100%',
    marginBottom: 25,
  },

  title: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textTransform: 'uppercase',
  },

  rightAligned: {
    marginTop: 20,
    marginBottom: 20,
    alignItems: 'flex-end',
  },

  underlineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    gap: 6,
  },

  label: {
    fontSize: 13,
  },

  underline: {
    flexGrow: 1,
    borderBottom: '1px solid #000',
    fontSize: 13,
    paddingBottom: 0.2,
    textAlign: 'center',
  },

  sicknessColumn: {
    flexGrow: 1,
  },

  sicknessRow: {
    marginBottom: 6,
  },

  sicknessText: {
    fontSize: 13,
    lineHeight: 1.35,
  },

  sicknessUnderline: {
    borderBottom: "1px solid #000",
    width: "100%",
    marginTop: 2,
  },

  signatureBlock: {
    marginTop: 90,
    alignItems: 'flex-end',
  },

  signatureLine: {
    marginBottom: 5,
  },

  doctorText: {
    fontSize: 13,
  },
});

// ------------------- AUTO WRAP FUNCTION -------------------

const wrapTextIntoLines = (text: string, maxChars: number) => {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    if ((current + " " + word).trim().length > maxChars) {
      lines.push(current.trim());
      current = word; // start next line
    } else {
      current += " " + word;
    }
  });

  if (current.trim() !== "") lines.push(current.trim());
  return lines;
};

// ---------------- COMPONENT ----------------

export default function MedicalCertificatePDF({ data }: { data: any }) {
  const patient_name = data.patient_name || '';
  const icNo = data.icNo || '';
  const sickness = data.sickness || '';
  const totalRestDays = data.totalRestDays || '';
  const rest_from = data.rest_from || '';
  const rest_to = data.rest_to || '';
  const description = data.description || '';
  const issued_date = data.issued_date || '';
  const doctorDetails = data.doctorDetails;

  // Auto-wrap sickness text (approx width = 75 chars)
  const sicknessLines = wrapTextIntoLines(sickness, 75);
  const descriptionLines = wrapTextIntoLines(description, 75);

  return (
    <Document>
      <Page size="A4" style={styles.page}>

        <Image src="/certificate_header.png" style={styles.headerImage} />

        <Text style={styles.title}>Medical Certificate</Text>

        <View style={styles.rightAligned}>
          <Text>
            Date / Tarikh:{' '}
            <Text style={{ fontWeight: 'bold' }}>
              {issued_date || '__________'}
            </Text>
          </Text>
        </View>

        <View style={styles.underlineRow}>
          <Text style={styles.label}>This is to certify that</Text>
          <Text style={styles.underline}>{patient_name}</Text>
        </View>

        <View style={styles.underlineRow}>
          <Text style={styles.label}>of</Text>
          <Text style={styles.underline}>{icNo}</Text>
        </View>

        {/* SICKNESS AUTO-WRAP + UNDERLINES */}
        <View style={styles.underlineRow}>
          <Text style={styles.label}>will be</Text>

          <View style={styles.sicknessColumn}>
            {sicknessLines.map((line, index) => (
              <View key={index} style={styles.sicknessRow}>
                <Text style={styles.sicknessText}>{line}</Text>
                <View style={styles.sicknessUnderline} />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.underlineRow}>
          <Text style={styles.label}>for</Text>
          <Text style={styles.underline}>{totalRestDays + ' days'}</Text>
        </View>

        <View style={styles.underlineRow}>
          <Text style={styles.label}>From</Text>
          <Text style={styles.underline}>{rest_from}</Text>

          <Text style={styles.label}>to</Text>
          <Text style={styles.underline}>{rest_to}</Text>
        </View>

        <View style={styles.underlineRow}>
          <Text style={styles.label}>Doctor on duty</Text>
          <Text style={styles.underline}>Dr.{doctorDetails?.name || ''}</Text>
        </View>

        <View style={styles.underlineRow}>
          <Text style={styles.label}>Details</Text>

          <View style={styles.sicknessColumn}>
            {descriptionLines.map((line:any, index:any) => (
              <View key={index} style={styles.sicknessRow}>
                <Text style={styles.sicknessText}>{line}</Text>
                <View style={styles.sicknessUnderline} />
              </View>
            ))}
          </View>
        </View>

        <View style={styles.signatureBlock}>
          <Text style={styles.signatureLine}>
            ______________________________
          </Text>

          <Text style={styles.doctorText}>Name: Dr.{doctorDetails?.name}</Text>
          <Text style={styles.doctorText}>
            Specialization: {doctorDetails?.details?.specialization}
          </Text>
          <Text style={styles.doctorText}>
            Phone: {doctorDetails?.details?.phone}
          </Text>
        </View>

      </Page>
    </Document>
  );
}
