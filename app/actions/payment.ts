'use server';

import db from '@/lib/db';
import { isAuthenticatedUser } from '@/utils/is-authenticated';

export const createPaymentAndDetails = async (data: any) => {
  try {
    const { userId, role } = await isAuthenticatedUser();

    // ✅ Allow only authorized roles
    if (!['ADMIN', 'ACCOUNT', 'RECEPTION'].includes(role ?? '')) {
      throw new Error('Unauthorized');
    }

    // ✅ Destructure expected fields
    const {
      payment_id,
      patient_id,
      appointment_id,
      discount,
      total_amount,
      amount_paid,
      payment_method,
    } = data;

    if (!patient_id || !appointment_id || !total_amount) {
      throw new Error('Missing required fields');
    }

    // ✅ Fetch current payment record
    const existingPayment = await db.payment.findUnique({
      where: { id: Number(payment_id) },
    });

    if (!existingPayment) {
      throw new Error('Payment record not found');
    }

    // ✅ Compute updated amount total
    // const newAmountPaid =
    //   parseFloat(existingPayment.amount_paid.toString()) +
    //   parseFloat(total_amount);

    // ✅ Update main payment record
    const updatedPayment = await db.payment.update({
      where: { id: Number(payment_id) },
      data: {
        amount_paid: total_amount,
        status:
          payment_method === 'INSURANCE'
            ? payment_method
            : total_amount >= parseFloat(total_amount)
            ? 'PAID'
            : 'PART',
        updated_at: new Date(),
      },
      include: {
        payments: true, // return all related payment details
      },
    });

    // ✅ Add payment detail record
    await db.paymentDetails.create({
      data: {
        payment_id: updatedPayment.id,
        amount: parseFloat(total_amount),
        method: payment_method,
      },
    });

    return {
      success: true,
      error: false,
      msg: 'Payment recorded successfully.',
      // data: updatedPayment,
    };
  } catch (error: any) {
    console.error('createPayment error:', error);
    return {
      success: false,
      error: true,
      msg: error?.message || 'Error recording payment.',
    };
  }
};
