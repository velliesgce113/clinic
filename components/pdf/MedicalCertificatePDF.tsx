// components/pdf/MedicalCertificatePDF.tsx
import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: { padding: 30, fontSize: 11, fontFamily: 'Helvetica' },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    textDecoration: 'underline',
  },
  section: { marginTop: 8, marginBottom: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 3 },
  longText: { marginTop: 6, textAlign: 'justify', lineHeight: 1.4 },
  footer: { marginTop: 20 },
  signature: { marginTop: 40, textAlign: 'left' },
  pageNumber: {
    position: 'absolute',
    bottom: 20,
    right: 30,
    fontSize: 10,
    color: 'grey',
  },
});

export default function MedicalCertificatePDF({ payload }: { payload: any }) {
  const p = payload || {};

  const patient = p.patient || {};
  const cert = p.certificate || {};
  const doc = p.doctor || {};
  const generatedAt = p.generatedAt || new Date().toISOString();

  const fullName = patient.name || '';
  const dob = patient.dob ? new Date(patient.dob).toLocaleDateString() : '';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>MEDICAL CERTIFICATE</Text>

        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold' }}>Patient Details</Text>
          <View style={styles.row}>
            <Text>
              Patient: {fullName} {patient.id ? ` (ID: ${patient.id})` : ''}
            </Text>
            <Text>Gender: {patient.gender || '-'}</Text>
          </View>
          <View style={styles.row}>
            <Text>DOB: {dob || '-'}</Text>
            <Text>Phone: {patient.phone || '-'}</Text>
          </View>
          {patient.address && <Text>Address: {patient.address}</Text>}
        </View>

        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold' }}>Clinical Details</Text>
          <Text style={styles.longText}>
            <Text style={{ fontWeight: 'bold' }}>Sickness: </Text>
            {cert.sickness || '-'}
          </Text>
          {cert.description && (
            <Text style={styles.longText}>
              <Text style={{ fontWeight: 'bold' }}>Description: </Text>
              {cert.description}
            </Text>
          )}
          <View style={styles.row}>
            <Text>
              Rest from:{' '}
              {cert.restFrom
                ? new Date(cert.restFrom).toLocaleDateString()
                : '-'}
            </Text>
            <Text>
              Rest to:{' '}
              {cert.restTo ? new Date(cert.restTo).toLocaleDateString() : '-'}
            </Text>
          </View>
          <Text style={styles.longText}>
            Fit to resume from:{' '}
            {cert.fitnessDate
              ? new Date(cert.fitnessDate).toLocaleDateString()
              : '-'}
          </Text>
          {cert.notes && (
            <Text style={styles.longText}>
              <Text style={{ fontWeight: 'bold' }}>Notes: </Text>
              {cert.notes}
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold' }}>Referring Doctor</Text>
          <Text>Name: {doc.name || '-'}</Text>
          <Text>Department: {doc.department || '-'}</Text>
          <Text>Specialization: {doc.specialization || '-'}</Text>
          <Text>Phone: {doc.phone || '-'}</Text>
        </View>

        <View style={styles.footer}>
          <Text>Generated: {new Date(generatedAt).toLocaleString()}</Text>
          <View style={styles.signature}>
            <Text>______________________________</Text>
            <Text>Signature</Text>
          </View>
        </View>

        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
          fixed
        />
      </Page>
    </Document>
  );
}
