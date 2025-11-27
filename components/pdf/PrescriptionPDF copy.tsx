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

  headerImage: {
    width: '100%',
    marginBottom: 25,
  },

  title: {
    textAlign: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textTransform: 'uppercase',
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
    paddingBottom: 0.2,
  },

  rxSymbol: {
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 15,
  },

  medicineRow: {
    marginTop: 10,
    paddingBottom: 5,
    borderBottom: '1px dashed #999',
  },

  signatureBlock: {
    marginTop: 70,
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

export default function PrescriptionPDF({ data }: { data: any }) {
  const patient_name = data.patient_name || '';
  const age = data.age || '';
  const gender = data.gender || '';
  const date = data.date || '';
  const doctorDetails = data.doctorDetails;

  const medicines = data.medicines || []; // Array of objects
  /*
    Example:
    medicines = [
      { name: "Paracetamol 500mg", dosage: "1 tablet", frequency: "3 times daily", duration: "5 days" }
    ]
  */

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header Image */}
        <Image src="/certificate_header.png" style={styles.headerImage} />

        {/* Title */}
        <Text style={styles.title}>Prescription</Text>

        {/* Date */}
        <View style={{ alignItems: 'flex-end', marginBottom: 10 }}>
          <Text>
            Date: <Text style={{ fontWeight: 'bold' }}>{date}</Text>
          </Text>
        </View>

        {/* Patient Details */}
        <View style={styles.underlineRow}>
          <Text style={styles.label}>Patient Name</Text>
          <Text style={styles.underline}>{patient_name}</Text>
        </View>

        <View style={styles.underlineRow}>
          <Text style={styles.label}>Age</Text>
          <Text style={styles.underline}>{age}</Text>

          <Text style={styles.label}>Gender</Text>
          <Text style={styles.underline}>{gender}</Text>
        </View>

        {/* RX Symbol */}
        <Text style={styles.rxSymbol}>℞</Text>

        {/* Medicine List */}
        {medicines.map((med: any, index: number) => (
          <View key={index} style={styles.medicineRow}>
            <Text>
              <Text style={{ fontWeight: 'bold' }}>
                {index + 1}. {med.name}
              </Text>
            </Text>
            <Text>Dosage: {med.dosage}</Text>
            <Text>Frequency: {med.frequency}</Text>
            <Text>Duration: {med.duration}</Text>
            {med.notes && <Text>Notes: {med.notes}</Text>}
          </View>
        ))}

        {/* Doctor Signature */}
        <View style={styles.signatureBlock}>
          <Text style={styles.signatureLine}>
            ______________________________
          </Text>

          <Text style={styles.doctorText}>Dr. {doctorDetails?.name}</Text>
          <Text style={styles.doctorText}>
            {doctorDetails?.details?.specialization}
          </Text>
          <Text style={styles.doctorText}>
            Phone: {doctorDetails?.details?.phone}
          </Text>
        </View>
      </Page>
    </Document>
  );
}
