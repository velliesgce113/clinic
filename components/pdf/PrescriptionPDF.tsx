import React from 'react';
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer';
import { format } from 'date-fns';

// ---------------- STYLES ----------------
const styles = StyleSheet.create({
  page: {
    padding: 35,
    fontSize: 13,
    fontFamily: 'Helvetica',
    lineHeight: 1.5,
    position: 'relative',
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

  rxSymbol: {
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 15,
  },

  doctorText: {
    fontSize: 13,
  },

  patientBlock: {
    marginTop: 5,
    marginBottom: 10,
  },

  signatureBlock: {
    marginTop: 60,
    alignItems: 'flex-start',
  },

  signatureLine: {
    marginBottom: 5,
  },

  /* ----------- TABLE SECTION ----------- */
  table: {
    width: '100%',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#000',
    marginTop: 10,
  },

  tableRow: {
    flexDirection: 'row',
  },

  tableColSerial: {
    width: '4%',
    borderRightWidth: 1,
    borderRightColor: '#000',
    padding: 4,
  },

  tableName: {
    width: '22%',
    borderRightWidth: 1,
    borderRightColor: '#000',
    padding: 4,
  },

  tableCategory: {
    width: '15%',
    borderRightWidth: 1,
    borderRightColor: '#000',
    padding: 4,
  },

  tableFrequency: {
    width: '15%',
    borderRightWidth: 1,
    borderRightColor: '#000',
    padding: 4,
  },

  tableDuration: {
    width: '15%',
    borderRightWidth: 1,
    borderRightColor: '#000',
    padding: 4,
  },

  tableInstruction: {
    width: '40%',
    padding: 4,
  },

  tableCellHeader: {
    fontSize: 10,
    fontWeight: 'bold',
  },

  tableCell: {
    fontSize: 9,
  },

  /* PAGE NUMBER */
  pageNumber: {
    position: 'absolute',
    bottom: 15,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 10,
    color: 'grey',
  },
});

// ---------------- COMPONENT ----------------

export default function PrescriptionPDF({ data }: { data: any }) {
  const doctorDetails = data.doctorDetails;
  const patient = data.patientDetails;
  const medicines = data?.drugs || [];
  const date = format(new Date(), 'yyyy-MM-dd');

  // console.log('KL', { data });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return { color: '#38a169' }; // green
      case 'PENDING':
        return { color: '#3182ce' }; // blue
      case 'CANCELLED':
        return { color: '#e53e3e' }; // red
      default:
        return { color: 'black' }; // grey
    }
  };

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

        {/* PATIENT DETAILS */}
        <View style={styles.patientBlock}>
          <Text style={styles.doctorText}>
            Patient Name: {patient.first_name} {patient.last_name}
          </Text>

          <Text style={styles.doctorText}>
            Date of Birth:{' '}
            {new Date(patient.date_of_birth).toLocaleDateString()}
          </Text>

          <Text style={styles.doctorText}>Gender: {patient.gender}</Text>
          <Text style={styles.doctorText}>Phone: {patient.phone}</Text>
          <Text style={styles.doctorText}>Email: {patient.email}</Text>
          <Text style={styles.doctorText}>Address: {patient.address}</Text>
          <Text style={styles.doctorText}>
            Blood Group: {patient.blood_group}
          </Text>
        </View>

        {/* MEDICINES TABLE */}
        <View style={styles.table}>
          {/* TABLE HEADER */}
          <View style={[styles.tableRow, { borderBottomWidth: 1 }]}>
            <View style={styles.tableColSerial}>
              <Text style={styles.tableCellHeader}>#</Text>
            </View>

            <View style={styles.tableName}>
              <Text style={styles.tableCellHeader}>Name</Text>
            </View>

            <View style={styles.tableCategory}>
              <Text style={styles.tableCellHeader}>Category</Text>
            </View>

            <View style={styles.tableFrequency}>
              <Text style={styles.tableCellHeader}>Frequency / Duration</Text>
            </View>

            {/* <View style={styles.tableDuration}>
              <Text style={styles.tableCellHeader}>Duration</Text>
            </View> */}

            <View style={styles.tableDuration}>
              <Text style={styles.tableCellHeader}>Issued Status</Text>
            </View>

            <View style={styles.tableInstruction}>
              <Text style={styles.tableCellHeader}>Instructions</Text>
            </View>
          </View>

          {/* TABLE BODY */}
          {medicines.map((drug: any, index: number) => (
            <View
              key={index}
              style={[styles.tableRow, { borderBottomWidth: 1 }]}
            >
              <View style={styles.tableColSerial}>
                <Text style={styles.tableCell}>{index + 1}</Text>
              </View>

              <View style={styles.tableName}>
                <Text style={styles.tableCell}>{drug.name}</Text>
              </View>

              <View style={styles.tableCategory}>
                <Text style={styles.tableCell}>{drug.category || '-'}</Text>
              </View>

              <View style={styles.tableFrequency}>
                <Text style={styles.tableCell}>
                  {drug.frequency || '-'} / {drug.duration || '-'}
                </Text>
              </View>

              {/* <View style={styles.tableDuration}>
                <Text style={styles.tableCell}>{drug.duration || '-'}</Text>
              </View> */}

              {/* <View style={styles.tableDuration}>
                <Text style={styles.tableCell}>{drug.status || '-'}</Text>
              </View> */}
              <View style={[styles.tableDuration, getStatusStyle(drug.status)]}>
                <Text style={styles.tableCell}>{drug.status || '-'}</Text>
              </View>

              <View style={styles.tableInstruction}>
                <Text style={styles.tableCell}>{drug.instructions || '-'}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* DOCTOR DETAILS + SIGNATURE */}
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

        {/* PAGE NUMBER */}
        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
        />
      </Page>
    </Document>
  );
}
