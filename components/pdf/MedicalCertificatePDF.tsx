import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 35,
    fontSize: 13,
    fontFamily: 'Helvetica',
    lineHeight: 1.5,
  },
  container: {
    border: '1px solid #ccc',
    padding: 18,
    backgroundColor: '#f9f9f9',
  },
  title: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 28,
    marginTop: 10,
    textTransform: 'uppercase',
  },
  paragraph: {
    fontSize: 13,
    marginBottom: 10,
  },
  bold: {
    fontWeight: 'bold',
  },
  signatureContainer: {
    marginTop: 35,
    textAlign: 'right',
  },
  signature: {
    fontWeight: 'bold',
  },

  /* Signature Block */
  signatureBlock: {
    marginTop: 35,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end', // ⬅ pushes both signature + name to right
  },
  signatureImage: {
    width: 120,
    height: 50,
    objectFit: 'contain',
    marginBottom: 5,
  },
  doctorName: {
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  header: {
    width: '100%',
    marginBottom: 20,
  },
  headerImage: {
    width: '100%',
  },
});

export default function MedicalCertificatePDF({ data }: { data: any }) {
  const patient_name = data.patient_name || '_________';
  const age = data.age || '__';
  const gender = data.gender || '___';
  const sickness = data.sickness || '_________________________________';
  const description = data.description || '_________________________________';
  const rest_from = data.rest_from || '____';
  const rest_to = data.rest_to || '____';
  const issued_date = data.issued_date || '__________';
  const doctor_name = data.doctor_name || 'Doctor Signature';

  let doctor_signature_url = '/4.png';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Image src="/certificate_header.png" style={styles.headerImage} />
          </View>

          {/* Title */}
          <Text style={styles.title}>Medical Certificate</Text>

          {/* Paragraphs exactly like your HTML */}
          <Text style={styles.paragraph}>
            This is to certify that{' '}
            <Text style={styles.bold}>{patient_name}</Text> aged{' '}
            <Text style={styles.bold}>{age}</Text> years, gender{' '}
            <Text style={styles.bold}>{gender}</Text> was examined by me.
          </Text>

          <Text style={styles.paragraph}>
            The patient is suffering from:{' '}
            <Text style={styles.bold}>{sickness}</Text>
          </Text>

          <Text style={styles.paragraph}>
            I advised the patient:{' '}
            <Text style={styles.bold}>{description}</Text>
          </Text>

          <Text style={styles.paragraph}>
            The patient is advised rest from{' '}
            <Text style={styles.bold}>{rest_from}</Text> to{' '}
            <Text style={styles.bold}>{rest_to}</Text>.
          </Text>

          <Text style={styles.paragraph}>
            Issued on: <Text style={styles.bold}>{issued_date}</Text>
          </Text>

          {/* Signature Block */}
          <View style={styles.signatureBlock}>
            {doctor_signature_url && (
              <Image style={styles.signatureImage} src={doctor_signature_url} />
            )}
            <Text style={styles.doctorName}>Dr.{doctor_name}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
