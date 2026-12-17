import { useEffect, useState } from 'react';
import { AppRoute, buildWhatsAppUrl } from '../data/vidrovelData';
import { WhatsAppIcon } from './WhatsAppIcon';

interface FloatingWhatsAppProps {
  currentRoute: AppRoute;
}

export function FloatingWhatsApp({ currentRoute }: FloatingWhatsAppProps) {
  const [visible, setVisible] = useState(currentRoute !== '/');

  const whatsappUrl = buildWhatsAppUrl(
    'Olá, equipe VIDROVEL! Gostaria de solicitar um orçamento de vidro ou serviço automotivo.'
  );

  useEffect(() => {
    const updateVisibility = () => {
      if (currentRoute !== '/') {
        setVisible(true);
        return;
      }
      setVisible(window.scrollY > 460);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
    };
  }, [currentRoute]);

  if (!visible) return null;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a VIDROVEL pelo WhatsApp"
      title="WhatsApp VIDROVEL"
      className="fixed bottom-4 right-4 z-40 inline-flex items-center justify-center w-11 h-11 rounded-full bg-black/90 hover:bg-[#C8161D] text-white border border-white/25 hover:border-white/50 shadow-lg shadow-black/50 backdrop-blur-md transition-all duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
    >
      <WhatsAppIcon className="w-5 h-5" />
    </a>
  );
}
