import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin } from 'lucide-react';
import { Language } from '../types';

// Fix for default marker icons in React Leaflet with Vite
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface CoverageMapSectionProps {
  currentLang: Language;
}

export const CoverageMapSection: React.FC<CoverageMapSectionProps> = ({ currentLang }) => {
  const content = {
    fr: {
      badge: 'Couverture',
      title: 'Zones couvertes par Waaxtu',
      description: 'Retrouvez nos offres de logements dans les principales villes et zones attractives du Sénégal.',
    },
    wo: {
      badge: 'Funu nekk',
      title: 'Funu nekk ci Waaxtu',
      description: 'Gis suñu kër yi ci dëkk yu mag yi ak barab yu am solo ci Senegaal.',
    }
  };

  const t = content[currentLang] || content.fr;

  const locations = [
    { name: 'Dakar', coords: [14.7167, -17.4677] as [number, number], desc: 'Capitale et centre d\'affaires' },
    { name: 'Diourbel', coords: [14.65, -16.2333] as [number, number], desc: 'Région historique' },
    { name: 'Fatick', coords: [14.3333, -16.4167] as [number, number], desc: 'Terres du Sine' },
    { name: 'Kaffrine', coords: [14.1, -15.55] as [number, number], desc: 'Au cœur du bassin arachidier' },
    { name: 'Kaolack', coords: [14.1333, -16.0667] as [number, number], desc: 'Carrefour commercial' },
    { name: 'Kédougou', coords: [12.55, -12.1833] as [number, number], desc: 'Région montagneuse et aurifère' },
    { name: 'Kolda', coords: [12.8833, -14.9333] as [number, number], desc: 'Le Fouladou' },
    { name: 'Louga', coords: [15.6167, -16.2167] as [number, number], desc: 'Carrefour du Ndiambour' },
    { name: 'Matam', coords: [15.65, -13.25] as [number, number], desc: 'Région du Fouta-Toro' },
    { name: 'Saint-Louis', coords: [16.0333, -16.5] as [number, number], desc: 'Ancienne capitale, ville d\'art et d\'histoire' },
    { name: 'Sédhiou', coords: [12.7, -15.55] as [number, number], desc: 'Le Pakao' },
    { name: 'Tambacounda', coords: [13.7667, -13.6667] as [number, number], desc: 'La plus vaste région du Sénégal' },
    { name: 'Thiès', coords: [14.7833, -16.9333] as [number, number], desc: 'Ville carrefour' },
    { name: 'Ziguinchor', coords: [12.5833, -16.2667] as [number, number], desc: 'Capitale de la Casamance' },
  ];

  return (
    <section id="couverture" className="py-20 bg-white border-t border-slate-200">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>{t.badge}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 font-['Cabinet_Grotesk'] leading-tight">
            {t.title}
          </h2>
          <p className="text-slate-600 text-lg leading-relaxed">
            {t.description}
          </p>
        </div>
        <div className="w-full h-[400px] md:h-[500px] rounded-3xl overflow-hidden shadow-xl border border-slate-200 relative isolate" style={{ zIndex: 0 }}>
          <MapContainer 
            center={[14.4392, -14.4781]} 
            zoom={6} 
            scrollWheelZoom={false} 
            className="w-full h-full"
            style={{ zIndex: 1 }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {locations.map((loc, idx) => (
              <Marker key={idx} position={loc.coords}>
                <Popup>
                  <div className="text-center">
                    <strong className="block text-slate-900">{loc.name}</strong>
                    <span className="text-slate-600 text-xs">{loc.desc}</span>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </section>
  );
};
