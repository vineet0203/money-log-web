import { z } from 'zod';
import { isValidPhoneNumber } from 'react-phone-number-input';

export const billerDetailsSchema = z.object({
  name: z.string().trim().min(1, 'Please enter a Biller / Vendor Name'),
  amount: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? NaN : Number(val)),
    z
      .number({ message: 'Please enter a valid price' })
      .positive('Price must be greater than 0')
  ),
  account_number: z
    .string()
    .trim()
    .max(100, 'Account number cannot exceed 100 characters')
    .optional()
    .or(z.literal('')),
  phone_number: z
    .preprocess(
      (val) => (typeof val === 'string' && val.trim() === '' ? undefined : val),
      z
        .string()
        .optional()
        .refine((val) => !val || isValidPhoneNumber(val), {
          message: 'Please enter a valid phone number for the selected country',
        })
    ),
  email: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || z.string().email().safeParse(val).success, {
      message: 'Please enter a valid email address',
    }),
  due_date: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: 'Please enter a valid due date (YYYY-MM-DD)',
    }),
});
