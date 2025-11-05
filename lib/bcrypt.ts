'use server';

import bcrypt from 'bcryptjs';


export async function passwordBcrypt(password: any) {
   const hashedPassword = await bcrypt.hash(password, 10);
 return hashedPassword;
}
