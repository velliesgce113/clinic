'use server';
import nodemailer from 'nodemailer';
import smtp from 'nodemailer-smtp-transport';
import Hogan from 'hogan.js';
import dotenv from 'dotenv';

import { staffCreatedTemplate } from '@/emails/staffCreatedTemplate';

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
      subject: 'Welcome to Clinic HMS',
      html: htmlToSend,
    });

    console.log('✅ Staff Created Email Sent to:', htmlData.email);
  } catch (error) {
    console.error('❌ Error sending staff created email:', error);
  }
}
