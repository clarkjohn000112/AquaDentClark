import React from 'react';

interface DoctorsViewProps {
  onBookNow: () => void;
}

const DoctorsView: React.FC<DoctorsViewProps> = ({ onBookNow }) => {
  const doctors = [
    {
      name: "Dr. Sarah Johnson",
      specialty: "General Dentist",
      exp: "12 Years Experience",
      bio: "Dr. Johnson focuses on preventative care, routine checkups, and patient education to maintain healthy smiles for life.",
    },
    {
      name: "Dr. Michael Chen",
      specialty: "Orthodontist",
      exp: "15 Years Experience",
      bio: "Specializing in braces and Invisalign, Dr. Chen helps patients of all ages achieve perfect, confident alignment.",
    },
    {
      name: "Dr. Emily Davis",
      specialty: "Pediatric Dentist",
      exp: "8 Years Experience",
      bio: "Dr. Davis creates a fun, safe, and fear-free environment for children to learn about oral hygiene and care.",
    },
    {
      name: "Dr. James Wilson",
      specialty: "Oral Surgeon",
      exp: "20 Years Experience",
      bio: "Expert in complex extractions, wisdom teeth removal, and dental implants with a focus on pain-free procedures.",
    },
    {
      name: "Dr. Olivia Martinez",
      specialty: "Cosmetic Dentist",
      exp: "10 Years Experience",
      bio: "Dedicated to smile makeovers using the latest technology in veneers, whitening, and bonding.",
    },
    {
      name: "Dr. Robert Taylor",
      specialty: "Periodontist",
      exp: "18 Years Experience",
      bio: "Specializes in the prevention, diagnosis, and treatment of periodontal disease, and in the placement of dental implants.",
    }
  ];

  return (
    <div className="w-full max-w-6xl mx-auto animate-[fadeIn_0.5s_ease-out]">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-[#2C3E50]">Meet Our Specialists</h2>
        <p className="text-[#2C3E50]/70 mt-2">Expert care from experienced professionals dedicated to your smile.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {doctors.map((doc, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-[#A4D6E1] flex flex-col sm:flex-row gap-6 hover:shadow-md transition-all group">
            <div className="flex-shrink-0 mx-auto sm:mx-0">
               <div className="w-24 h-24 rounded-full flex items-center justify-center text-2xl font-bold text-[#4E8C8C] bg-[#E5F3F3] border-2 border-[#E5F3F3] group-hover:border-[#4E8C8C] transition-colors">
                  {doc.name.split(' ')[1][0]}{doc.name.split(' ')[2]?.[0] || ''}
               </div>
            </div>
            
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-xl font-bold text-[#2C3E50]">{doc.name}</h3>
              <p className="text-[#4E8C8C] font-medium text-sm uppercase tracking-wide mb-2">{doc.specialty}</p>
              <p className="text-xs text-gray-500 mb-3 font-semibold bg-gray-50 inline-block px-2 py-1 rounded">{doc.exp}</p>
              <p className="text-[#2C3E50]/70 text-sm mb-5 leading-relaxed">
                {doc.bio}
              </p>
              <button 
                onClick={onBookNow}
                className="inline-flex items-center justify-center sm:justify-start text-sm font-semibold text-[#4E8C8C] hover:text-[#3A6B6B] gap-1 transition-colors group-hover:gap-2"
              >
                Book Appointment
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DoctorsView;