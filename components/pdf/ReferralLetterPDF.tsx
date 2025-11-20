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
  // page: { padding: 30, fontSize: 11, fontFamily: 'Helvetica' },
  // page: {
  //   padding: 35,
  //   fontSize: 11,
  //   fontFamily: 'Helvetica',
  //   lineHeight: 1,
  // },
  page: {
    paddingTop: 35,
    paddingLeft: 35,
    paddingRight: 35,
    paddingBottom: 70, // ← ADDED
    fontSize: 11,
    fontFamily: 'Helvetica',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 28,
    marginTop: 10,
    textDecoration: 'underline',
  },

  section: { marginTop: 8, marginBottom: 6 },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 3,
  },

  longText: {
    marginTop: 6,
    textAlign: 'justify',
    lineHeight: 1.4,
  },

  footer: { marginTop: 20 },
  signature: { marginTop: 40, textAlign: 'left' },
  pageNumber: {
    position: 'absolute',
    bottom: 20,
    right: 30,
    fontSize: 10,
    color: 'grey',
  },
  header: {
    width: '100%',
    marginBottom: 20,
  },
  headerImage: {
    width: '100%',
  },
});

export default function ReferralLetterPDF({ data }: { data: any }) {
  console.log({ data });
  const p = data;

  const patient = p.patient;
  const fromDoc = p.fromDoctor;
  const referral = p.referralResponse;
  const diagnosis = p.diagnosisHistory?.[0];
  const vitals = p.vitalsHistory?.[0];

  const fullName = `${patient.first_name} ${patient.last_name}`;
  const gender = patient.gender || '-';
  const dob = patient.date_of_birth
    ? new Date(patient.date_of_birth).toLocaleDateString()
    : '-';

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Image src="/certificate_header.png" style={styles.headerImage} />
        </View>
        {/* TITLE */}
        <Text style={styles.title}>REFERRAL LETTER</Text>

        {/* PATIENT DETAILS */}
        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold' }}>Patient Details</Text>

          <View style={styles.row}>
            <Text>
              Patient: {fullName} (ID: {patient.id})
            </Text>
            <Text>Gender: {gender}</Text>
          </View>

          <View style={styles.row}>
            <Text>DOB: {dob}</Text>
            <Text>Phone: {patient.phone}</Text>
          </View>

          {patient.address && <Text>Address: {patient.address}</Text>}
        </View>

        {/* REFERRED TO */}
        <View style={styles.section}>
          <Text style={{ fontWeight: 'bold' }}>Referred To</Text>

          <View style={styles.row}>
            <Text>
              {referral.to_doctor_name} — {referral.speciality}
            </Text>
            <Text>
              Date: {new Date(referral.created_at).toLocaleDateString()}
            </Text>
          </View>

          {referral.hospital_name && (
            <Text>Hospital: {referral.hospital_name}</Text>
          )}
          {referral.hospital_address && (
            <Text>Address: {referral.hospital_address}</Text>
          )}
          {referral.hospital_phone && (
            <Text>Phone: {referral.hospital_phone}</Text>
          )}
        </View>

        {/* DIAGNOSIS */}
        {diagnosis && (
          <View style={styles.section}>
            <Text style={{ fontWeight: 'bold' }}>Diagnosis</Text>

            <Text style={styles.longText}>Symptoms: {diagnosis.symptoms}</Text>
            <Text style={styles.longText}>
              Diagnosis: {diagnosis.diagnosis}
            </Text>
            <Text style={styles.longText}>Symptoms: {diagnosis.symptoms}</Text>
          </View>
        )}

        {/* VITALS */}
        {vitals && (
          <View style={styles.section}>
            <Text style={{ fontWeight: 'bold' }}>Vital Signs</Text>

            <View style={styles.row}>
              <Text>Temperature</Text>
              <Text>{vitals.body_temperature} °C</Text>
            </View>

            <View style={styles.row}>
              <Text>Blood Pressure</Text>
              <Text>
                {vitals.systolic}/{vitals.diastolic} mmHg
              </Text>
            </View>

            <View style={styles.row}>
              <Text>Heart Rate</Text>
              <Text>{vitals.heartRate} BPM</Text>
            </View>

            <View style={styles.row}>
              <Text>Respiratory Rate</Text>
              <Text>{vitals.respiratory_rate}</Text>
            </View>

            <View style={styles.row}>
              <Text>SpO₂</Text>
              <Text>{vitals.oxygen_saturation}%</Text>
            </View>

            <View style={styles.row}>
              <Text>Weight</Text>
              <Text>{vitals.weight} kg</Text>
            </View>

            <View style={styles.row}>
              <Text>Height</Text>
              <Text>{vitals.height} cm</Text>
            </View>
          </View>
        )}

        {/* DESCRIPTION */}
        {referral.detailed_description && (
          <View style={styles.section}>
            <Text style={{ fontWeight: 'bold' }}>Detailed Description</Text>
            <Text style={styles.longText}>{referral.detailed_description}</Text>
          </View>
        )}

        {/* NOTES */}
        {referral.notes && (
          <View style={styles.section}>
            <Text style={{ fontWeight: 'bold' }}>Notes</Text>
            <Text style={styles.longText}>{referral.notes}</Text>
          </View>
        )}

        {/* REFERRING DOCTOR */}
        <View style={styles.footer}>
          <Text style={{ fontWeight: 'bold' }}>Referring Doctor Details:</Text>

          <Text>Dr.{fromDoc.name}</Text>
          <Text>{fromDoc.details?.specialization}</Text>
          <Text>{fromDoc.phone}</Text>

          <View style={styles.signature}>
            <Text>______________________________</Text>
            <Text>Signature</Text>
          </View>
        </View>
        {/* PAGE NUMBER */}
        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
          fixed
        />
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
