import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer';

// ---------------- STYLES ----------------
const styles = StyleSheet.create({
  page: {
    padding: 35,
    fontSize: 13,
    fontFamily: 'Helvetica',
    lineHeight: 1.5,
  },

  // page: {
  //   paddingTop: 35,
  //   paddingLeft: 35,
  //   paddingRight: 35,
  //   paddingBottom: 70, // ← ADDED
  //   fontSize: 13,
  //   fontFamily: 'Helvetica',
  //   lineHeight: 1.5,
  // },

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
    alignItems: 'center',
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

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <Image src="/certificate_header.png" style={styles.headerImage} />

        {/* Title */}
        <Text style={styles.title}>Medical Certificate</Text>

        {/* Date Right Side */}
        <View style={styles.rightAligned}>
          <Text>
            Date / Tarikh:{' '}
            <Text style={{ fontWeight: 'bold' }}>
              {issued_date || '__________'}
            </Text>
          </Text>
        </View>

        {/* ---- MAIN CONTENT EXACTLY LIKE YOUR HTML ---- */}

        {/* Line 1 */}
        <View style={styles.underlineRow}>
          <Text style={styles.label}>This is to certify that</Text>
          <Text style={styles.underline}>{patient_name}</Text>
        </View>

        {/* Line 2 */}
        <View style={styles.underlineRow}>
          <Text style={styles.label}>of</Text>
          <Text style={styles.underline}>{icNo}</Text>
        </View>

        {/* Line 3 */}
        <View style={styles.underlineRow}>
          <Text style={styles.label}>will be</Text>
          <Text style={styles.underline}>{sickness}</Text>
        </View>

        {/* Line 4 */}
        <View style={styles.underlineRow}>
          <Text style={styles.label}>for</Text>
          <Text style={styles.underline}>{totalRestDays + ' days'}</Text>
        </View>

        {/* Line 5 */}
        <View style={styles.underlineRow}>
          <Text style={styles.label}>From</Text>
          <Text style={styles.underline}>{rest_from}</Text>

          <Text style={styles.label}>to</Text>
          <Text style={styles.underline}>{rest_to}</Text>
        </View>

        {/* Line 6 */}
        <View style={styles.underlineRow}>
          <Text style={styles.label}>Doctor on duty</Text>
          <Text style={styles.underline}>Dr.{doctorDetails?.name || ''}</Text>
        </View>

        {/* Line 7 */}
        <View style={styles.underlineRow}>
          <Text style={styles.label}>Details</Text>
          <Text style={styles.underline}>{description}</Text>
        </View>

        {/* ---- SIGNATURE BLOCK ---- */}
        <View style={styles.signatureBlock}>
          <Text style={styles.signatureLine}>
            ______________________________
          </Text>

          <Text style={styles.doctorText}>Name: Dr. {doctorDetails?.name}</Text>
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
