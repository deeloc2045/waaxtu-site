import React, { useState, useEffect } from 'react';
import { ChevronDown, MapPin } from 'lucide-react';
import { Language } from '../types';

interface FaqSectionProps {
  currentLang: Language;
}

const faqs = [
  {
    question: "Comment réserver un studio à l'heure à Dakar ?",
    answer: "Sur Waaxtu, il vous suffit de rechercher 'Dakar', de choisir la durée souhaitée (1h, 3h, 6h, etc.) et de sélectionner un studio disponible. Le paiement se fait de manière sécurisée via Wave ou Orange Money, et la confirmation est immédiate.",
    location: "Dakar"
  },
  {
    question: "Peut-on louer un appartement pour le week-end à Saly ?",
    answer: "Absolument. Waaxtu propose des locations courte durée à Saly, idéales pour vos week-ends. Vous pouvez réserver pour 24h ou 48h selon vos besoins, et profiter des plus belles résidences de la Petite Côte.",
    location: "Saly"
  },
  {
    question: "Y a-t-il des chambres ou espaces de travail disponibles à Thiès ?",
    answer: "Oui, notre réseau s'étend à Thiès. Que ce soit pour vous reposer quelques heures ou pour un espace calme pour travailler, vous trouverez des offres adaptées à Thiès avec des tarifs flexibles.",
    location: "Thiès"
  },
  {
    question: "Les paiements par Wave et Orange Money sont-ils acceptés partout ?",
    answer: "Oui, le paiement via Wave et Orange Money est entièrement intégré sur notre plateforme pour faciliter vos réservations au Sénégal, que vous soyez à Dakar, Saly ou Thiès.",
    location: "Sénégal"
  },
  {
    question: "Comment devenir hôte ou bailleur sur Waaxtu ?",
    answer: "L'inscription est gratuite pour les bailleurs avec 0 % de commission prélevée sur vos tarifs. Vous percevez l'intégralité de vos revenus de location pour vos biens situés à Dakar, Saly, Thiès et d'autres régions.",
    location: "Sénégal"
  }
];

export const FaqSection: React.FC<FaqSectionProps> = ({ currentLang }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [detectedCity, setDetectedCity] = useState<string | null>(null);

  useEffect(() => {
    // Essayons de détecter la ville via l'API publique ipapi.co
    fetch('https://ipapi.co/json/')
      .then(res => res.json())
      .then(data => {
        if (data.city) {
          const city = data.city;
          setDetectedCity(city);
          
          // Chercher une FAQ correspondant à la ville détectée pour l'ouvrir par défaut
          const index = faqs.findIndex(faq => faq.location.toLowerCase() === city.toLowerCase());
          if (index !== -1) {
            setOpenIndex(index);
          }
        }
      })
      .catch(() => {
        // Silently ignore location detection failure
      });
  }, []);

  // Schema.org FAQ structured data
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <section className="py-20 bg-white">
      {/* Inject Structured Data for SEO */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">
            Questions Fréquentes
          </h2>
          <p className="text-slate-600 text-lg">
            Tout ce que vous devez savoir sur la location à l'heure et courte durée au Sénégal (Dakar, Saly, Thiès).
          </p>
          {detectedCity && (
            <p className="text-sm font-medium text-orange-500 mt-2">
              <MapPin className="w-4 h-4 inline-block mr-1" />
              Offres et informations adaptées pour <strong>{detectedCity}</strong>
            </p>
          )}
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            const isDetectedLocation = detectedCity && faq.location.toLowerCase() === detectedCity.toLowerCase();
            
            return (
              <div 
                key={index} 
                className={`border rounded-2xl transition-all duration-300 ${
                  isOpen ? 'border-orange-200 bg-orange-50/30' : 'border-slate-100 bg-white hover:border-slate-200'
                } ${isDetectedLocation ? 'ring-2 ring-orange-400 ring-offset-2' : ''}`}
              >
                <button
                  id={`faq-btn-${index}`}
                  aria-expanded={isOpen}
                  aria-controls={`faq-content-${index}`}
                  className="w-full text-left px-6 py-5 flex items-center justify-between focus:outline-none"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                >
                  <div className="flex-1 pr-4">
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider text-slate-400 mb-2">
                      <MapPin aria-hidden="true" className="w-3 h-3" />
                      {faq.location}
                      {isDetectedLocation && (
                        <span className="ml-2 bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full normal-case text-xs font-semibold">
                          Près de chez vous
                        </span>
                      )}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900">{faq.question}</h3>
                  </div>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isOpen ? 'bg-orange-100 text-orange-600' : 'bg-slate-50 text-slate-400'
                  }`}>
                    <ChevronDown aria-hidden="true" className={`w-5 h-5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                
                <div 
                  id={`faq-content-${index}`}
                  role="region"
                  aria-labelledby={`faq-btn-${index}`}
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="px-6 pb-6 text-slate-600 leading-relaxed pt-2 border-t border-slate-100/50">
                    {faq.answer}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
