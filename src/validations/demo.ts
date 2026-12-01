import { z } from 'zod';
import { isValidPhoneNumber } from 'react-phone-number-input';

export function getLocalTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseTimeSlotToMinutes(slot: string): number {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(slot.trim());
  if (!match) return -1;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + minutes;
}

export const requestDemoSchema = z
  .object({
    firstName: z.string().trim().min(1, 'Please enter your first name'),
    lastName: z.string().trim().min(1, 'Please enter your last name'),
    workEmail: z
      .string()
      .trim()
      .min(1, 'Please enter your work email')
      .email('Please enter a valid work email address'),
    mobileNumber: z.preprocess(
      (val) => (typeof val === 'string' ? val.trim() : ''),
      z
        .string()
        .min(1, 'Please enter your mobile number')
        .refine((val) => isValidPhoneNumber(val), {
          message: 'Please enter a valid mobile number for the selected country',
        })
    ),
    scheduleDate: z
      .string()
      .min(1, 'Please select a schedule date')
      .refine(
        (val) => val >= getLocalTodayDateString(),
        { message: 'Please choose today or a future date' }
      ),
    scheduleTime: z.string().min(1, 'Please select a schedule time'),
    address: z
      .string()
      .trim()
      .min(5, 'Please enter your full address (street, city, state, ZIP)'),
  })
  .superRefine(({ scheduleDate, scheduleTime }, ctx) => {
    if (scheduleDate && scheduleTime && scheduleDate === getLocalTodayDateString()) {
      const now = new Date();
      const nowMinutes = now.getHours() * 60 + now.getMinutes();
      const slotMinutes = parseTimeSlotToMinutes(scheduleTime);
      if (slotMinutes !== -1 && slotMinutes <= nowMinutes) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['scheduleTime'],
          message: 'Please select a future time slot for today',
        });
      }
    }
  });

export type RequestDemoFormValues = z.infer<typeof requestDemoSchema>;
