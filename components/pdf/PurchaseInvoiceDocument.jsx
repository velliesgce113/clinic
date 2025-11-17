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
    padding: 25,
    fontSize: 12,
    fontFamily: 'Helvetica',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 10,
    marginBottom: 20,
    borderBottom: '2 solid #0a84ff',
  },
  logo: { width: 70, height: 70 },
  companyInfo: { textAlign: 'right' },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0a84ff',
  },
  companyDetails: { fontSize: 10, marginTop: 2 },

  title: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
    textDecoration: 'underline',
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0a84ff',
    marginTop: 10,
    marginBottom: 5,
  },

  section: {
    marginBottom: 10,
    lineHeight: 1.5,
  },

  label: { fontWeight: 'bold' },

  table: {
    marginTop: 10,
    border: '1 solid #ccc',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#efefef',
    borderBottom: '1 solid #ccc',
    padding: 6,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '1 solid #ddd',
    padding: 6,
  },

  colName: { width: '40%' },
  colQty: { width: '20%' },
  colPrice: { width: '20%' },
  colTotal: { width: '20%', textAlign: 'right' },

  colHeader: {
    fontWeight: 'bold',
  },

  totalBox: {
    marginTop: 20,
    padding: 10,
    width: '40%',
    border: '1 solid #000',
    marginLeft: 'auto',
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  // NEW: Notes Section
  notesBox: {
    marginTop: 20,
    padding: 10,
    border: '1 solid #777',
    borderRadius: 4,
  },
  notesTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#0a84ff',
  },
  notesText: {
    fontSize: 11,
    lineHeight: 1.4,
  },

  footer: {
    marginTop: 30,
    fontSize: 10,
    color: '#777',
    textAlign: 'center',
  },
});

export default function PurchaseInvoiceDocument({ data }) {
  const invoice = data || {};

  const formatCurrency = (v) => `RM ${Number(v).toFixed(2)}`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* HEADER */}
        <View style={styles.header}>
          <Image style={styles.logo} src="/logo.png" />
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>Your Hospital Name</Text>
            <Text style={styles.companyDetails}>123 Main Road, Chennai</Text>
            <Text style={styles.companyDetails}>+91 98765 43210</Text>
            <Text style={styles.companyDetails}>info@hospital.com</Text>
          </View>
        </View>

        {/* TITLE */}
        <Text style={styles.title}>Purchase Invoice</Text>

        {/* PROVIDER DETAILS */}
        <Text style={styles.sectionTitle}>Provider Details</Text>
        <View style={styles.section}>
          <Text>
            <Text style={styles.label}>Provider Name: </Text>
            {invoice.providerName}
          </Text>

          {invoice.providerAddress && (
            <Text>
              <Text style={styles.label}>Address: </Text>
              {invoice.providerAddress}
            </Text>
          )}

          {invoice.providerPhone && (
            <Text>
              <Text style={styles.label}>Phone: </Text>
              {invoice.providerPhone}
            </Text>
          )}

          {invoice.providerEmail && (
            <Text>
              <Text style={styles.label}>Email: </Text>
              {invoice.providerEmail}
            </Text>
          )}
        </View>

        {/* INVOICE DETAILS */}
        <Text style={styles.sectionTitle}>Invoice Details</Text>
        <View style={styles.section}>
          <Text>
            <Text style={styles.label}>Invoice ID: </Text>
            {invoice.id}
          </Text>

          <Text>
            <Text style={styles.label}>Purchase Date: </Text>
            {new Date(invoice.purchaseDate).toLocaleDateString()}
          </Text>

          <Text>
            <Text style={styles.label}>Created At: </Text>
            {new Date(invoice.created_at).toLocaleString()}
          </Text>

          <Text>
            <Text style={styles.label}>Status: </Text>
            {invoice.status}
          </Text>
        </View>

        {/* TABLE */}
        <Text style={styles.sectionTitle}>Purchased Items</Text>

        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.colName, styles.colHeader]}>Drug Name</Text>
            <Text style={[styles.colQty, styles.colHeader]}>Qty</Text>
            <Text style={[styles.colPrice, styles.colHeader]}>Price</Text>
            <Text style={[styles.colTotal, styles.colHeader]}>Subtotal</Text>
          </View>

          {invoice.drugs?.map((item, index) => {
            const subtotal = item.quantity * item.pricePerUnit;

            return (
              <View style={styles.tableRow} key={index}>
                <Text style={styles.colName}>{item.drug?.name}</Text>
                <Text style={styles.colQty}>{item.quantity}</Text>
                <Text style={styles.colPrice}>
                  {formatCurrency(item.pricePerUnit)}
                </Text>
                <Text style={styles.colTotal}>{formatCurrency(subtotal)}</Text>
              </View>
            );
          })}
        </View>

        {/* TOTAL BOX */}
        <View style={styles.totalBox}>
          <View style={styles.totalRow}>
            <Text style={styles.label}>Grand Total:</Text>
            <Text style={styles.label}>
              {formatCurrency(invoice.totalCost)}
            </Text>
          </View>
        </View>

        {/* ⭐ NEW — Notes Section */}
        {/* {invoice.notes && (
          <>
            <Text style={styles.sectionTitle}>Notes</Text>

            <View style={styles.notesBox}>
              <Text style={styles.notesText}>{invoice.notes}</Text>
            </View>
          </>
        )} */}

        {/* FOOTER */}
        <Text style={styles.footer}>
          Generated by HMS — {new Date().toLocaleString()}
        </Text>
      </Page>
    </Document>
  );
}
