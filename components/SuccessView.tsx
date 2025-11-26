import React from 'react';
import { Appointment } from '../types';
import { generateGoogleCalendarLink } from '../utils/calendar';

interface SuccessViewProps {
  appointment: Appointment;
  onReset: () => void;
}

const SuccessView: React.FC<SuccessViewProps> = ({ appointment, onReset }) => {
  const calendarLink = generateGoogleCalendarLink(appointment);

  return (
    <div className="w-full max-w-lg mx-auto bg-white p-8 rounded-2xl shadow-2xl border-t-4 border-[#4E8C8C] text-center animate-[fadeIn_0.5s_ease-out]">
      <div className="w-16 h-16 bg-[#E5F3F3] rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-8 h-8 text-[#4E8C8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      
      <h2 className="text-2xl font-bold text-[#2C3E50] mb-2">Booking Confirmed!</h2>
      <p className="text-[#2C3E50]/70 mb-8">We have scheduled your appointment successfully.</p>
      
      <div className="bg-[#E5F3F3] rounded-xl p-6 mb-8 text-left space-y-3 border border-[#A4D6E1]">
        <div className="flex justify-between">
          <span className="text-gray-500">Patient</span>
          <span className="font-semibold text-[#2C3E50]">{appointment.patientName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Date</span>
          <span className="font-semibold text-[#2C3E50]">{appointment.date}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Time</span>
          <span className="font-semibold text-[#2C3E50]">{appointment.time}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Reason</span>
          <span className="font-semibold text-[#4E8C8C]">{appointment.reason}</span>
        </div>
      </div>

      <div className="space-y-3">
        <a
          href={calendarLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center w-full bg-[#4E8C8C] hover:bg-[#3A6B6B] text-white font-semibold py-3 rounded-xl transition-colors shadow-lg shadow-blue-100"
        >
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
             <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 002 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5v-5z"/>
          </svg>
          Add to Google Calendar
        </a>
        
        <button
          onClick={onReset}
          className="w-full bg-white hover:bg-[#E5F3F3] text-[#2C3E50] font-medium py-3 rounded-xl border border-gray-200 transition-colors"
        >
          Book Another Appointment
        </button>
      </div>
    </div>
  );
};

export default SuccessView;