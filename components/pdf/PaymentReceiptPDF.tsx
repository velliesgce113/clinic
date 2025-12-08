import React from "react";
import {
    Document,
    Page,
    Text,
    View,
    Image,
    StyleSheet,
} from "@react-pdf/renderer";
import { formatDate } from "@/utils";

const styles = StyleSheet.create({
    page: {
        padding: 35,
        fontSize: 11,
        fontFamily: "Helvetica",
        position: "relative",
        minHeight: "100%",
    },

    // HEADER IMAGE
    headerImage: {
        width: "100%",
        marginBottom: 20,
    },

    // MAIN TITLE
    title: {
        textAlign: "center",
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 18,
    },

    // HEADER: HOSPITAL LEFT + RECEIPT RIGHT
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 15,
    },

    hospitalBox: {
        width: "60%",
    },

    receiptBox: {
        width: "40%",
        textAlign: "right",
    },

    label: {
        fontWeight: "bold",
        marginRight: 4,
    },

    patientBlock: {
        marginTop: 10,
        marginBottom: 20,
    },

    patientText: {
        fontSize: 12,
        marginBottom: 2,
    },

    section: {
        marginBottom: 20,
    },

    // TABLE
    table: {
        width: "100%",
        border: "1px solid #ccc",
        borderRadius: 4,
        marginTop: 8,
    },

    tableRow: {
        flexDirection: "row",
        borderBottom: "1px solid #ccc",
    },

    tableHeader: {
        backgroundColor: "#f2f2f2",
        fontWeight: "bold",
    },

    tableCell: {
        padding: 8,
        fontSize: 11,
        borderRight: "1px solid #ccc",
    },

    tableCellLast: {
        padding: 8,
        fontSize: 11,
    },

    // FOOTER
    footer: {
        position: "absolute",
        bottom: 20,
        left: 0,
        right: 0,
        textAlign: "center",
        fontSize: 10,
        color: "grey",
    },
});

export default function PaymentReceiptPDF({ data }: { data: any }) {

    const payment = data.payment;
    const patient = payment.patient;

    return (
        <Document>
            <Page size="A4" style={styles.page}>

                {/* HEADER IMAGE */}
                <Image src="/certificate_header.png" style={styles.headerImage} />

                {/* TITLE */}
                <Text style={styles.title}>Payment Receipt</Text>

                {/* HEADER ROW */}
                <View style={styles.headerRow}>
                    <View style={styles.hospitalBox}>
                    </View>

                    <View style={styles.receiptBox}>
                        <Text>
                            <Text style={styles.label}>Receipt No: </Text>
                            {String(payment?.receipt_number).padStart(5, "0")}
                        </Text>
                        <Text>
                            <Text style={styles.label}>Date: </Text>
                            {formatDate(payment.payment_date)}
                        </Text>
                    </View>
                </View>

                {/* PATIENT DETAILS */}
                <View style={styles.patientBlock}>
                    <Text style={[styles.label, { fontSize: 13 }]}>Patient Details</Text>
                    <Text style={styles.patientText}>
                        Name: {patient.first_name} {patient.last_name}
                    </Text>
                    <Text style={styles.patientText}>
                        Date of Birth: {new Date(patient.date_of_birth).toLocaleDateString()}
                    </Text>
                    <Text style={styles.patientText}>
                        Gender: {patient.gender}
                    </Text>
                    <Text style={styles.patientText}>
                        Phone: {patient.phone}
                    </Text>
                    {patient.email && (
                        <Text style={styles.patientText}>Email: {patient.email}</Text>
                    )}
                </View>

                {/* PAYMENT SUMMARY TABLE */}
                <View style={styles.section}>
                    <Text style={[styles.label, { fontSize: 13 }]}>Payment Summary</Text>

                    <View style={styles.table}>
                        {/* Table Header */}
                        <View style={[styles.tableRow, styles.tableHeader]}>
                            <Text style={[styles.tableCell, { width: "30%" }]}>Total Amount</Text>
                            <Text style={[styles.tableCell, { width: "25%" }]}>Amount Paid</Text>
                            <Text style={[styles.tableCell, { width: "20%" }]}>Mode</Text>
                            <Text style={[styles.tableCellLast, { width: "25%" }]}>Status</Text>
                        </View>

                        {/* Table Row */}
                        <View style={styles.tableRow}>
                            <Text style={[styles.tableCell, { width: "30%" }]}>
                                RM {payment.total_amount}
                            </Text>

                            <Text style={[styles.tableCell, { width: "25%" }]}>
                                RM {payment.amount_paid}
                            </Text>

                            <Text style={[styles.tableCell, { width: "20%" }]}>
                                {payment.payment_method}
                            </Text>

                            <Text style={[styles.tableCellLast, { width: "25%" }]}>
                                {payment.status}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* FOOTER */}
                <Text style={styles.footer}>This is a system-generated receipt.</Text>

            </Page>
        </Document>
    );
}
