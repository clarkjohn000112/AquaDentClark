import { Appointment } from '../types';

export const generateGoogleCalendarLink = (appointment: Appointment): string => {
  const { date, time, reason, patientName, durationMinutes } = appointment;
  
  // Construct Start Time
  const startDateTime = new Date(`${date}T${time}:00`);
  const endDateTime = new Date(startDateTime.getTime() + durationMinutes * 60000);

  const formatDate = (d: Date) => {
    return d.toISOString().replace(/-|:|\.\d\d\d/g, "");
  };

  const start = formatDate(startDateTime);
  const end = formatDate(endDateTime);

  const title = encodeURIComponent(`Dentist Appointment: ${reason}`);
  const details = encodeURIComponent(`Patient: ${patientName}\nReason: ${reason}\nBooked via DentalAI.`);
  const location = encodeURIComponent("DentalAI Hospital, 123 Smile Street");

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
};