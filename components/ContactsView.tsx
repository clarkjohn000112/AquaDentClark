import React from 'react';

const ContactsView: React.FC = () => {
  const contacts = [
    {
      name: "Clark John Casin",
      title: "Software Engineer",
      email: "ccasin@onetool.ph",
      phone: "+63 917 123 4567" // Placeholder number
    },
    // You can add more contacts here manually in the future
  ];

  return (
    <div className="w-full max-w-5xl mx-auto animate-[fadeIn_0.5s_ease-out]">
      {/* Header */}
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-[#2C3E50]">Contact Us</h2>
        <p className="text-[#2C3E50]/70 mt-2">Get in touch with our team</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-center">
        {contacts.map((contact, idx) => (
          <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-[#A4D6E1] hover:shadow-md transition-all duration-300 flex flex-col items-center text-center group">
            <div className="w-24 h-24 bg-[#E5F3F3] rounded-full flex items-center justify-center text-[#4E8C8C] font-bold text-3xl mb-6 group-hover:bg-[#4E8C8C] group-hover:text-white transition-colors duration-300">
              {contact.name.charAt(0)}
            </div>
            
            <h3 className="text-xl font-bold text-[#2C3E50] mb-1">{contact.name}</h3>
            <p className="text-[#4E8C8C] font-medium mb-6 uppercase text-xs tracking-wider">{contact.title}</p>
            
            <div className="space-y-3 w-full border-t border-gray-100 pt-6">
              <div className="flex items-center justify-center gap-3 text-[#2C3E50]/80 text-sm">
                <svg className="w-4 h-4 text-[#4E8C8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                <a href={`mailto:${contact.email}`} className="hover:text-[#4E8C8C] transition-colors">{contact.email}</a>
              </div>
              <div className="flex items-center justify-center gap-3 text-[#2C3E50]/80 text-sm">
                 <svg className="w-4 h-4 text-[#4E8C8C]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                 <span>{contact.phone}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContactsView;