// components/pdf/MedicalCertificatePDF.tsx
import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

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
    marginBottom: 15,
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

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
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
            I advised the patient: <Text style={styles.bold}>{description}</Text>
          </Text>

          <Text style={styles.paragraph}>
            The patient is advised rest from{' '}
            <Text style={styles.bold}>{rest_from}</Text> to{' '}
            <Text style={styles.bold}>{rest_to}</Text>.
          </Text>

          <Text style={styles.paragraph}>
            Issued on: <Text style={styles.bold}>{issued_date}</Text>
          </Text>

          {/* Signature */}
          <View style={styles.signatureContainer}>
            <Text style={styles.signature}>{doctor_name}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
