import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminModal } from './AdminModal';

const AdminRoutePage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Inject strict noindex, nofollow, noarchive meta tag on secret admin route
    let robotsMeta = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    const prevContent = robotsMeta?.getAttribute('content') || '';

    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.name = 'robots';
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.content = 'noindex, nofollow, noarchive';

    return () => {
      if (robotsMeta) {
        robotsMeta.content = prevContent || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
      }
    };
  }, []);

  return (
    <div className="min-h-[60vh] bg-slate-950 flex items-center justify-center p-4">
      <AdminModal isOpen={true} onClose={() => navigate('/')} />
    </div>
  );
};

export default AdminRoutePage;
