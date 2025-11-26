import React, { useState, useEffect } from 'react';
import { Appointment } from '../types';
import { getTakenSlots, saveAppointmentToSheet, getServices } from '../utils/googleSheets';

interface ManualFormProps {
  onAppointmentBooked: (appt: Appointment) => void;
  initialData?: Appointment | null;
}

const AVAILABLE_TIMES = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"
];

const ManualForm: React.FC<ManualFormProps> = ({ onAppointmentBooked, initialData }) => {
  const [formData, setFormData] = useState({
    patientName: '',
    date: '',
    time: '',
    reason: '' // Will be set after fetching services
  });
  
  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const [reasons, setReasons] = useState<string[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isLoadingReasons, setIsLoadingReasons] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch Services (Reasons) on mount
  useEffect(() => {
    const fetchReasons = async () => {
      setIsLoadingReasons(true);
      try {
        const services = await getServices();
        const serviceNames = services.map(s => s.name);
        
        if (serviceNames.length > 0) {
          setReasons(serviceNames);
          // Set default reason if not already set by initialData
          if (!initialData?.reason) {
            setFormData(prev => ({ ...prev, reason: serviceNames[0] }));
          }
        } else {
          // Fallback if sheet is empty
          const fallbackReasons = ["Regular Checkup", "Teeth Cleaning", "Tooth Pain", "Emergency"];
          setReasons(fallbackReasons);
          if (!initialData?.reason) {
             setFormData(prev => ({ ...prev, reason: fallbackReasons[0] }));
          }
        }
      } catch (err) {
        console.error("Failed to load services", err);
        const fallbackReasons = ["Regular Checkup", "Teeth Cleaning", "Tooth Pain", "Emergency"];
        setReasons(fallbackReasons);
        if (!initialData?.reason) {
             setFormData(prev => ({ ...prev, reason: fallbackReasons[0] }));
        }
      } finally {
        setIsLoadingReasons(false);
      }
    };

    fetchReasons();
  }, [initialData]);

  // Pre-fill form when initialData changes
  useEffect(() => {
    if (initialData) {
      setFormData(prev => ({
        ...prev,
        patientName: initialData.patientName,
        date: initialData.date,
        time: initialData.time,
        reason: initialData.reason, // Attempt to set reason, even if it doesn't match list exactly
      }));
    }
  }, [initialData]);

  // Fetch taken slots when date changes
  useEffect(() => {
    if (formData.date) {
      setIsLoadingSlots(true);
      getTakenSlots(formData.date).then(slots => {
        setTakenSlots(slots);
        setIsLoadingSlots(false);
      });
    }
  }, [formData.date]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleTimeSelect = (time: string) => {
    if (!takenSlots.includes(time)) {
      setFormData(prev => ({ ...prev, time }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (takenSlots.includes(formData.time)) {
      alert("This time slot is already booked. Please choose another.");
      return;
    }

    setIsSubmitting(true);
    const appointment = { ...formData, durationMinutes: 30 };
    
    // Save to Database (Google Sheet)
    const saved = await saveAppointmentToSheet(appointment);
    
    setIsSubmitting(false);
    
    if (saved) {
        onAppointmentBooked(appointment);
    } else {
        alert("Failed to save booking. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto bg-white p-8 rounded-2xl shadow-xl border border-[#A4D6E1] relative overflow-hidden">
      
      {initialData && (
        <div className="absolute top-0 left-0 right-0 bg-[#E5F3F3] border-b border-[#A4D6E1] p-3 text-center">
          <p className="text-sm text-[#2C3E50] flex items-center justify-center gap-2">
            <svg className="w-4 h-4 text-[#4E8C8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            <span className="font-semibold">AI Pre-filled:</span> Review details before confirming.
          </p>
        </div>
      )}

      <h3 className={`text-xl font-bold text-[#2C3E50] mb-6 ${initialData ? 'mt-8' : ''}`}>
        {initialData ? 'Review & Confirm' : 'Book Appointment'}
      </h3>
      
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#2C3E50] mb-1">Full Name</label>
          <input
            type="text"
            name="patientName"
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4E8C8C] focus:border-[#4E8C8C] outline-none transition-all"
            placeholder="John Doe"
            value={formData.patientName}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2C3E50] mb-1">Date</label>
          <input
            type="date"
            name="date"
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4E8C8C] focus:border-[#4E8C8C] outline-none"
            value={formData.date}
            onChange={handleChange}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2C3E50] mb-2">
            Time {isLoadingSlots && <span className="text-xs text-[#4E8C8C] ml-2 animate-pulse">(Checking availability...)</span>}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {AVAILABLE_TIMES.map(t => {
                const isTaken = takenSlots.includes(t);
                const isSelected = formData.time === t;
                return (
                    <button
                        key={t}
                        type="button"
                        disabled={isTaken}
                        onClick={() => handleTimeSelect(t)}
                        className={`text-sm py-2 rounded-md transition-all ${
                            isSelected 
                                ? 'bg-[#4E8C8C] text-white shadow-md' 
                                : isTaken 
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed decoration-slice' 
                                    : 'bg-white border border-gray-200 hover:border-[#4E8C8C] hover:text-[#4E8C8C]'
                        }`}
                    >
                        {t}
                    </button>
                )
            })}
          </div>
           {/* Visual validation warning */}
           {takenSlots.includes(formData.time) && (
             <p className="text-xs text-red-500 mt-2">
                ⚠ Selected time is unavailable. Please change it.
             </p>
          )}
          <input type="hidden" name="time" value={formData.time} required />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#2C3E50] mb-1">
            Reason for Visit 
            {isLoadingReasons && <span className="text-xs text-[#4E8C8C] font-normal ml-2">(Loading services...)</span>}
          </label>
          <select
            name="reason"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4E8C8C] focus:border-[#4E8C8C] outline-none bg-white"
            value={formData.reason}
            onChange={handleChange}
            disabled={isLoadingReasons}
          >
            {isLoadingReasons && <option>Loading...</option>}
            {!isLoadingReasons && reasons.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
            {!isLoadingReasons && initialData?.reason && !reasons.includes(initialData.reason) && (
                 <option value={initialData.reason}>{initialData.reason} (Custom)</option>
            )}
          </select>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !formData.time || takenSlots.includes(formData.time)}
          className={`w-full mt-4 text-white font-semibold py-3 rounded-xl shadow-md transition-colors duration-200 ${
              isSubmitting || !formData.time || takenSlots.includes(formData.time)
                ? 'bg-gray-400 cursor-wait' 
                : 'bg-[#4E8C8C] hover:bg-[#3A6B6B]'
          }`}
        >
          {isSubmitting ? 'Booking...' : (initialData ? 'Confirm Corrected Details' : 'Confirm Booking')}
        </button>
      </div>
    </form>
  );
};

export default ManualForm;