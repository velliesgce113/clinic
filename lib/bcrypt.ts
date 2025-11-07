'use server';

import bcrypt from 'bcryptjs';


export async function passwordBcrypt(password: any) {
   const hashedPassword = await bcrypt.hash(password, 10);
 return hashedPassword;
}

export async function generateStrongPassword(length = 12) {
 
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const special = "!@#$&*";

  // Ensure at least one from each category
  const allChars = upper + lower + numbers + special;
  let password = "";

  password += upper[Math.floor(Math.random() * upper.length)];
  password += lower[Math.floor(Math.random() * lower.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += special[Math.floor(Math.random() * special.length)];

  // Fill the rest
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // Shuffle to avoid predictable order
  password = password
    .split("")
    .sort(() => 0.5 - Math.random())
    .join("");

  return password;
}

