import React, { useEffect, useState } from 'react';
import { getServices, ServiceData } from '../utils/googleSheets';

interface ServiceCategory {
  category: string;
  services: { name: string; desc: string }[];
}

const ServicesView: React.FC = () => {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const rawServices = await getServices();
      
      // Group flat list by category
      const grouped = rawServices.reduce((acc, curr) => {
        const existingCategory = acc.find(c => c.category === curr.category);
        if (existingCategory) {
          existingCategory.services.push({ name: curr.name, desc: curr.desc });
        } else {
          acc.push({
            category: curr.category,
            services: [{ name: curr.name, desc: curr.desc }]
          });
        }
        return acc;
      }, [] as ServiceCategory[]);

      setCategories(grouped);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  return (
    <div className="w-full max-w-5xl mx-auto animate-[fadeIn_0.5s_ease-out]">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-[#2C3E50]">Our Services</h2>
        <p className="text-[#2C3E50]/70 mt-2">Comprehensive dental care for you and your family</p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 border-4 border-[#4E8C8C] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-gray-500">Loading services from database...</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 text-gray-500 bg-[#E5F3F3] rounded-xl border border-[#A4D6E1]">
            No services found. Please check the "Services" sheet in the database.
        </div>
      ) : (
        <div className="space-y-8">
          {categories.map((category, idx) => (
            <div key={idx} className="bg-white rounded-xl shadow-sm border border-[#A4D6E1] overflow-hidden">
              <div className="bg-[#E5F3F3] px-6 py-4 border-b border-[#A4D6E1]">
                <h3 className="text-xl font-bold text-[#2C3E50]">{category.category}</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {category.services.map((service, sIdx) => (
                  <div key={sIdx} className="p-6 hover:bg-[#E5F3F3] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="md:w-1/3">
                      <h4 className="font-semibold text-[#2C3E50]">{service.name}</h4>
                    </div>
                    <div className="md:w-2/3">
                      <p className="text-[#2C3E50]/70 text-sm leading-relaxed">{service.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ServicesView;