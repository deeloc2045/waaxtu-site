import React from 'react';
import { Star, Quote, MapPin, CheckCircle2 } from 'lucide-react';
import { Language } from '../types';
import { LOCALES, TESTIMONIALS } from '../data/content';
import { Avatar } from './Avatar';

interface TestimonialsSectionProps {
  currentLang: Language;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ currentLang }) => {
  const t = LOCALES[currentLang].testimonials;

  return (
    <section id="temoignages" className="py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 text-xs font-bold px-3.5 py-1.5 rounded-full">
            <Star className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
            <span>Avis Clients & Bailleurs</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black font-['Cabinet_Grotesk',sans-serif] text-slate-900 tracking-tight">
            {t.title}
          </h2>
          <p className="text-slate-600 text-base">
            {t.subtitle}
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="mt-14 grid md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.id}
              className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4 relative"
            >
              <div className="space-y-3">
                {/* Stars Rating */}
                <div className="flex items-center gap-1 text-orange-500">
                  {[...Array(item.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-orange-500" />
                  ))}
                </div>

                {/* Comment */}
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                  "{item.comment}"
                </p>
              </div>

              {/* Author Footer */}
              <div className="pt-4 border-t border-slate-200/60 flex items-center gap-3">
                <Avatar 
                  name={item.name} 
                  className="border-2 border-orange-500" 
                />
                <div>
                  <h4 className="font-bold text-sm text-slate-900 flex items-center gap-1">
                    <span>{item.name}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
                  </h4>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-orange-500" />
                    <span>{item.location}</span>
                  </div>
                  <div className="text-[10px] text-orange-600 font-bold mt-0.5">
                    {item.tag}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
