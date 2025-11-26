import React, { useEffect, useState, useMemo } from 'react';
import { Appointment } from '../types';
import { getAppointments, cancelAppointment } from '../utils/googleSheets';

interface AdminDashboardProps {
  onLogout: () => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');
  
  // Action state
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchAppointments = async () => {
    setIsLoading(true);
    const data = await getAppointments();
    setAppointments(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // Filter Logic
  const filteredAppointments = useMemo(() => {
    return appointments.filter(appt => {
      const matchesSearch = 
        appt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        appt.reason.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDate = filterDate ? appt.date === filterDate : true;
      
      return matchesSearch && matchesDate;
    });
  }, [appointments, searchTerm, filterDate]);

  // Stats Logic
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const total = appointments.length;
    const todayCount = appointments.filter(a => a.date === today).length;
    // Calculate upcoming (future dates including today)
    const upcomingCount = appointments.filter(a => a.date >= today).length;
    
    return { total, todayCount, upcomingCount };
  }, [appointments]);

  const handleExportCSV = () => {
    if (filteredAppointments.length === 0) return;
    
    const headers = ['Date', 'Time', 'Patient Name', 'Reason'];
    const csvContent = [
      headers.join(','),
      ...filteredAppointments.map(appt => 
        [appt.date, appt.time, `"${appt.patientName}"`, `"${appt.reason}"`].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `appointments_export_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCancel = async (appt: Appointment) => {
    if (!window.confirm(`Are you sure you want to cancel the appointment for ${appt.patientName} on ${appt.date}?`)) {
      return;
    }

    // Create a pseudo-ID for tracking loading state since we don't have real IDs
    const id = `${appt.date}-${appt.time}-${appt.patientName}`;
    setProcessingId(id);

    const success = await cancelAppointment(appt);
    
    if (success) {
      await fetchAppointments(); // Refresh list
    } else {
      alert("Failed to cancel appointment. \n\nPlease ensure you have updated and redeployed the Google Apps Script in your spreadsheet to include the 'cancel' action logic.");
    }
    setProcessingId(null);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 animate-[fadeIn_0.5s_ease-out]">
      
      {/* Header & Stats Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-3xl font-bold text-[#2C3E50]">Admin Dashboard</h2>
           <p className="text-[#2C3E50]/70">Welcome back, Admin</p>
        </div>
        <button 
            onClick={onLogout}
            className="px-4 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-100 font-medium"
        >
            Logout
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-[#A4D6E1] shadow-sm flex flex-col">
           <span className="text-[#2C3E50]/60 text-sm font-medium uppercase tracking-wide">Total Appointments</span>
           <span className="text-4xl font-bold text-[#4E8C8C] mt-2">{stats.total}</span>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-[#A4D6E1] shadow-sm flex flex-col">
           <span className="text-[#2C3E50]/60 text-sm font-medium uppercase tracking-wide">Today's Schedule</span>
           <span className="text-4xl font-bold text-[#2C3E50] mt-2">{stats.todayCount}</span>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-[#A4D6E1] shadow-sm flex flex-col">
           <span className="text-[#2C3E50]/60 text-sm font-medium uppercase tracking-wide">Upcoming</span>
           <span className="text-4xl font-bold text-[#A4D6E1] mt-2">{stats.upcomingCount}</span>
        </div>
      </div>

      {/* Actions Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-[#A4D6E1] shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
         <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
            <div className="relative">
                <svg className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                <input 
                    type="text" 
                    placeholder="Search patient or reason..." 
                    className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#4E8C8C] outline-none w-full md:w-64"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <input 
                type="date" 
                className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#4E8C8C] outline-none text-[#2C3E50]"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
            />
            {(searchTerm || filterDate) && (
                <button 
                    onClick={() => { setSearchTerm(''); setFilterDate(''); }}
                    className="text-sm text-[#4E8C8C] hover:text-[#3A6B6B] font-medium"
                >
                    Clear Filters
                </button>
            )}
         </div>

         <div className="flex gap-3 w-full md:w-auto">
             <button 
                onClick={handleExportCSV}
                className="flex-1 md:flex-none px-4 py-2 text-sm bg-[#E5F3F3] text-[#4E8C8C] border border-[#A4D6E1] rounded-lg hover:bg-[#d0ebeb] transition-colors font-medium flex items-center justify-center gap-2"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Export CSV
             </button>
             <button 
                onClick={fetchAppointments}
                disabled={isLoading}
                className="flex-1 md:flex-none px-4 py-2 text-sm bg-[#4E8C8C] text-white rounded-lg hover:bg-[#3A6B6B] transition-colors font-medium flex items-center justify-center gap-2"
            >
                <svg className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                Refresh
             </button>
         </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-xl shadow-sm border border-[#A4D6E1] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#E5F3F3]">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-[#2C3E50] uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-4 text-xs font-bold text-[#2C3E50] uppercase tracking-wider">Patient Name</th>
                <th className="px-6 py-4 text-xs font-bold text-[#2C3E50] uppercase tracking-wider">Reason</th>
                <th className="px-6 py-4 text-xs font-bold text-[#2C3E50] uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-[#2C3E50] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                 <tr>
                     <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                         <div className="flex items-center justify-center gap-2">
                            <div className="w-5 h-5 border-2 border-[#4E8C8C] border-t-transparent rounded-full animate-spin"></div>
                            Loading appointments...
                         </div>
                     </td>
                 </tr>
              ) : filteredAppointments.length === 0 ? (
                <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                        {searchTerm || filterDate ? 'No appointments match your filters.' : 'No appointments found.'}
                    </td>
                </tr>
              ) : (
                filteredAppointments.map((appt, idx) => {
                  const id = `${appt.date}-${appt.time}-${appt.patientName}`;
                  const isProcessing = processingId === id;

                  return (
                    <tr key={idx} className="hover:bg-[#E5F3F3]/50 transition-colors group">
                      <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-[#2C3E50]">{appt.date}</div>
                          <div className="text-sm text-[#2C3E50]/70">{appt.time}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-semibold text-[#2C3E50]">{appt.patientName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-[#E5F3F3] text-[#4E8C8C] border border-[#A4D6E1]/50">
                              {appt.reason}
                          </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                          <span className="flex items-center gap-1.5 text-sm text-[#4E8C8C] font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4E8C8C]"></span>
                            Confirmed
                          </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                          <button
                            onClick={() => handleCancel(appt)}
                            disabled={isProcessing}
                            className={`text-sm font-medium px-3 py-1.5 rounded-md transition-colors ${
                                isProcessing 
                                ? 'text-gray-400 cursor-not-allowed' 
                                : 'text-red-500 hover:bg-red-50 hover:text-red-700'
                            }`}
                          >
                             {isProcessing ? 'Cancelling...' : 'Cancel'}
                          </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;