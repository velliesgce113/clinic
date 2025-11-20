'use server';
import nodemailer from 'nodemailer';
import smtp from 'nodemailer-smtp-transport';
import Hogan from 'hogan.js';
import dotenv from 'dotenv';

import { staffCreatedTemplate } from '@/emails/staffCreatedTemplate';
import { medicalCertificateTemplate } from '@/emails/medicalCertificateTemplate';

dotenv.config();

const {
  SMTP_HOST,
  SMTP_USERNAME,
  SMTP_PASSWORD,
  SMTP_FROM_EMAIL,
  SMTP_FROM_NAME,
  APP_URL,
} = process.env;

const transporter = nodemailer.createTransport(
  smtp({
    host: SMTP_HOST,
    port: 587,
    auth: {
      user: SMTP_USERNAME,
      pass: SMTP_PASSWORD,
    },
  }),
);

export async function staffCreatedEmail(htmlData: any) {
  try {

    const compiledTemplate = Hogan.compile(staffCreatedTemplate);
    const htmlToSend = compiledTemplate.render({
      fullName: htmlData.name,
      email: htmlData.email,
      password: htmlData.password,
      appUrl: `${process.env.APP_URL}/verify?token=${htmlData?.token}`
    });

    await transporter.sendMail({
      from: `${SMTP_FROM_NAME} <${SMTP_FROM_EMAIL}>`,
      to: htmlData.email.toLowerCase(),
      subject: 'Welcome to IHIS',
      html: htmlToSend,
    });
  } catch (error) {
    console.error('❌ Error sending staff created email:', error);
  }
}

// export async function sendMedicalCertificateFormEmail(payload: any) {
//   try {
//     const { data, pdfBase64 } = payload;

//     const compiledTemplate = Hogan.compile(staffCreatedTemplate);

//     const htmlToSend = compiledTemplate.render({
//       fullName: data.patient_name,
//       email: data.email,
//     });

//     await transporter.sendMail({
//       from: `${SMTP_FROM_NAME} <${SMTP_FROM_EMAIL}>`,
//       to: data.email.toLowerCase(), // <-- FIXED
//       subject: 'Your Medical Certificate',
//       html: htmlToSend,
//       attachments: [
//         {
//           filename: `medical-certificate-${data.patient_name}.pdf`,
//           content: pdfBase64.split('base64,')[1],
//           encoding: 'base64',
//         },
//       ],
//     });

//     console.log('📩 Medical certificate email sent');
//     return { success: true };
//   } catch (error) {
//     console.error('❌ Error sending medical certificate:', error);
//     return { success: false, error };
//   }
// }

export async function sendMedicalCertificateFormEmail(payload: any) {
  try {
    const { data, pdfBase64 } = payload;

    // Compile patient certificate email template
    const compiledTemplate = Hogan.compile(medicalCertificateTemplate);

    const htmlToSend = compiledTemplate.render({
      fullName: data.patient_name,
      age: data.age,
      gender: data.gender,
      doctorName: data.doctor_name,
      specialization: data.specialization,
      restFrom: data.rest_from,
      restTo: data.rest_to,
      issuedDate: data.issued_date,
    });

    await transporter.sendMail({
      from: `${SMTP_FROM_NAME} <${SMTP_FROM_EMAIL}>`,
      to: data.email.toLowerCase(),
      subject: 'Your Medical Certificate',
      html: htmlToSend,
      attachments: [
        {
          filename: `medical-certificate-${data.patient_name}.pdf`,
          content: pdfBase64.includes('base64,')
            ? pdfBase64.split('base64,')[1]
            : pdfBase64,
          encoding: 'base64',
        },
      ],
    });

    console.log('📩 Medical certificate email sent');
    return { success: true };
  } catch (error) {
    console.error('❌ Error sending medical certificate:', error);
    return { success: false, error };
  }
}
