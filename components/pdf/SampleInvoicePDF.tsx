// components/pdf/InvoicePDF.tsx
import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from '@react-pdf/renderer';

// ---------- Styles ----------
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 12,
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: { width: 80, height: 80 },
  hospitalName: { fontSize: 18, fontWeight: 'bold' },
  section: { marginBottom: 15 },
  table: {
    // display: 'table',
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  tableRow: {
    flexDirection: 'row',
  },
  tableCell: {
    borderStyle: 'solid',
    borderWidth: 1,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    padding: 5,
    flexGrow: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    right: 30,
    textAlign: 'center',
    fontSize: 10,
    color: 'grey',
  },
});

// ---------- MAIN DOCUMENT ----------
export default function InvoicePDF({ invoice }: any) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* HEADER */}
        <View style={styles.header}>
          <Image
            src="/logo.png" // PUBLIC folder
            style={styles.logo}
          />
          <Text style={styles.hospitalName}>Your Hospital Name</Text>
        </View>

        {/* PATIENT DETAILS */}
        <View style={styles.section}>
          <Text>Patient Name: {invoice.patient_name}</Text>
          <Text>Patient ID: {invoice.patient_id}</Text>
          <Text>Date: {invoice.date}</Text>
        </View>

        {/* TABLE */}
        <View style={styles.table}>
          {/* Table Header */}
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>Service</Text>
            <Text style={styles.tableCell}>Qty</Text>
            <Text style={styles.tableCell}>Price</Text>
            <Text style={styles.tableCell}>Total</Text>
          </View>

          {/* Table Body */}
          {invoice.items.map((item: any, index: number) => (
            <View style={styles.tableRow} key={index}>
              <Text style={styles.tableCell}>{item.name}</Text>
              <Text style={styles.tableCell}>{item.qty}</Text>
              <Text style={styles.tableCell}>{item.price}</Text>
              <Text style={styles.tableCell}>{item.qty * item.price}</Text>
            </View>
          ))}
        </View>

        {/* GRAND TOTAL */}
        <View style={{ marginTop: 15 }}>
          <Text style={{ fontSize: 14, fontWeight: 'bold' }}>
            Total Amount: ₹{invoice.total}
          </Text>
        </View>

        {/* FOOTER */}
        <Text style={styles.footer}>This is a computer-generated invoice.</Text>
      </Page>
    </Document>
  );
}
