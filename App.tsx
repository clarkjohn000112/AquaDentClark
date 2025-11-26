import React, { useState } from 'react';
import { Appointment, AppointmentStatus, BookingMode } from './types';
import VoiceAgent from './components/VoiceAgent';
import ManualForm from './components/ManualForm';
import SuccessView from './components/SuccessView';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import ServicesView from './components/ServicesView';
import ContactsView from './components/ContactsView';
import PrivacyPolicyView from './components/PrivacyPolicyView';
import DoctorsView from './components/DoctorsView';

type ViewMode = 'USER' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD' | 'SERVICES' | 'CONTACTS' | 'PRIVACY' | 'DOCTORS';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('USER');
  
  // User App State
  const [status, setStatus] = useState<AppointmentStatus>('IDLE');
  const [mode, setMode] = useState<BookingMode>(BookingMode.MANUAL);
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [draftAppointment, setDraftAppointment] = useState<Appointment | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Called when the Manual Form is submitted (Final Step)
  const handleFinalBooking = (appt: Appointment) => {
    setAppointment(appt);
    setStatus('CONFIRMED');
    setError(null);
    setDraftAppointment(null); // Clear draft
  };

  // Called when Voice Agent finishes collecting data (Intermediate Step)
  const handleVoiceDraft = (appt: Appointment) => {
    setDraftAppointment(appt);
    setMode(BookingMode.MANUAL); // Switch to manual mode for review
    setError(null);
  };

  const handleReset = () => {
    setStatus('IDLE');
    setAppointment(null);
    setDraftAppointment(null);
    setError(null);
    setMode(BookingMode.MANUAL);
  };

  const switchMode = (newMode: BookingMode) => {
    setMode(newMode);
    // If switching manually, clear the draft so the user gets a fresh form
    if (newMode === BookingMode.MANUAL) {
      setDraftAppointment(null);
    }
  };

  const handleAdminLogin = () => {
    setViewMode('ADMIN_DASHBOARD');
  };

  const handleAdminLogout = () => {
    setViewMode('USER');
  };

  const handleBookNowFromDoctors = () => {
      setViewMode('USER');
      setMode(BookingMode.MANUAL);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E5F3F3] to-white text-[#2C3E50] font-sans selection:bg-[#A4D6E1] flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-[#A4D6E1]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div 
             className="flex items-center gap-2 cursor-pointer" 
             onClick={() => setViewMode('USER')}
          >
            <div className="w-8 h-8 bg-[#4E8C8C] rounded-lg flex items-center justify-center text-white font-bold text-lg">D</div>
            <h1 className="text-xl font-bold text-[#2C3E50]">
              AquaDentClark
            </h1>
          </div>
          <nav className="hidden sm:flex space-x-6 text-sm font-medium text-[#2C3E50]/70">
            {viewMode === 'ADMIN_DASHBOARD' ? (
                <span className="text-[#4E8C8C] px-3 py-1 bg-[#E5F3F3] rounded-full">Admin Mode</span>
            ) : (
                <>
                    <button 
                        onClick={() => setViewMode('SERVICES')} 
                        className={`transition-colors ${viewMode === 'SERVICES' ? 'text-[#4E8C8C] font-semibold' : 'hover:text-[#4E8C8C]'}`}
                    >
                        Services
                    </button>
                    <button 
                        onClick={() => setViewMode('DOCTORS')} 
                        className={`transition-colors ${viewMode === 'DOCTORS' ? 'text-[#4E8C8C] font-semibold' : 'hover:text-[#4E8C8C]'}`}
                    >
                        Doctors
                    </button>
                    <button 
                        onClick={() => setViewMode('CONTACTS')} 
                        className={`transition-colors ${viewMode === 'CONTACTS' ? 'text-[#4E8C8C] font-semibold' : 'hover:text-[#4E8C8C]'}`}
                    >
                        Contact
                    </button>
                </>
            )}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-grow w-full">
        
        {viewMode === 'ADMIN_LOGIN' && (
            <AdminLogin 
                onLogin={handleAdminLogin} 
                onCancel={() => setViewMode('USER')} 
            />
        )}

        {viewMode === 'ADMIN_DASHBOARD' && (
            <AdminDashboard onLogout={handleAdminLogout} />
        )}

        {viewMode === 'SERVICES' && (
            <ServicesView />
        )}

        {viewMode === 'DOCTORS' && (
            <DoctorsView onBookNow={handleBookNowFromDoctors} />
        )}

        {viewMode === 'CONTACTS' && (
            <ContactsView />
        )}

        {viewMode === 'PRIVACY' && (
            <PrivacyPolicyView />
        )}

        {viewMode === 'USER' && (
            <>
                <div className="text-center mb-12">
                  <h2 className="text-4xl font-extrabold text-[#2C3E50] mb-4 tracking-tight">
                    Smart Scheduling for <span className="text-[#4E8C8C]">Healthier Smiles</span>
                  </h2>
                  <p className="text-lg text-[#2C3E50]/80 max-w-2xl mx-auto">
                    Book your next checkup instantly using our advanced AI voice assistant or the traditional form.
                  </p>
                </div>

                {error && (
                  <div className="max-w-md mx-auto mb-8 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-center gap-3">
                     <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                     {error}
                  </div>
                )}

                {status === 'CONFIRMED' && appointment ? (
                  <SuccessView appointment={appointment} onReset={handleReset} />
                ) : (
                  <div className="max-w-4xl mx-auto">
                    {/* Toggle Switch */}
                    <div className="flex justify-center mb-10">
                      <div className="bg-white p-1 rounded-xl shadow-sm border border-[#A4D6E1] inline-flex">
                        <button
                          onClick={() => switchMode(BookingMode.MANUAL)}
                          className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                            mode === BookingMode.MANUAL
                              ? 'bg-[#4E8C8C] text-white shadow-md'
                              : 'text-[#2C3E50]/60 hover:text-[#2C3E50] hover:bg-[#E5F3F3]'
                          }`}
                        >
                          Manual Form
                        </button>
                        <button
                          onClick={() => switchMode(BookingMode.VOICE)}
                          className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                            mode === BookingMode.VOICE
                              ? 'bg-[#4E8C8C] text-white shadow-md'
                              : 'text-[#2C3E50]/60 hover:text-[#2C3E50] hover:bg-[#E5F3F3]'
                          }`}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
                          AI Voice Assistant
                        </button>
                      </div>
                    </div>

                    {/* View Container */}
                    <div className="transition-all duration-300 transform">
                      {mode === BookingMode.MANUAL ? (
                        <ManualForm 
                          onAppointmentBooked={handleFinalBooking} 
                          initialData={draftAppointment}
                        />
                      ) : (
                        <VoiceAgent onAppointmentBooked={handleVoiceDraft} onError={setError} />
                      )}
                    </div>
                  </div>
                )}
            </>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-[#A4D6E1] bg-white/50 backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-[#2C3E50]/60">
          <p>© 2025 AquaDentClark. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button 
                onClick={() => setViewMode('ADMIN_LOGIN')}
                className="hover:text-[#4E8C8C] transition-colors"
            >
                Admin Access
            </button>
            <button
                onClick={() => setViewMode('PRIVACY')}
                className="hover:text-[#4E8C8C] transition-colors"
            >
                Privacy Policy
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;