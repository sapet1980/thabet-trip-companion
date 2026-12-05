import { z } from 'zod';

export const demoRequestSchema = z.object({
  companyName: z.string().trim().min(2, 'اكتب اسم الشركة').max(120, 'اسم الشركة طويل جدًا'),
  contactName: z.string().trim().min(2, 'اكتب اسم مسؤول التواصل').max(100, 'اسم المسؤول طويل جدًا'),
  email: z.string().trim().min(3, 'اكتب البريد الإلكتروني').max(255, 'البريد الإلكتروني طويل جدًا').pipe(z.email('اكتب بريدًا إلكترونيًا صحيحًا')),
  phone: z.string().trim().max(30, 'رقم الهاتف طويل جدًا').regex(/^$|^[+0-9()\s-]{7,30}$/, 'اكتب رقم هاتف صحيحًا'),
  fleetSize: z.enum(['', '1-5', '6-20', '21-50', '51+']),
  message: z.string().trim().max(1000, 'الرسالة يجب ألا تتجاوز 1000 حرف'),
  website: z.string().max(200),
});

export type DemoRequestInput = z.infer<typeof demoRequestSchema>;
