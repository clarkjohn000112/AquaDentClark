export interface Appointment {
  patientName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM (24hr)
  reason: string;
  durationMinutes: number;
}

export enum BookingMode {
  MANUAL = 'MANUAL',
  VOICE = 'VOICE',
}

export type AppointmentStatus = 'IDLE' | 'BOOKING' | 'CONFIRMED';