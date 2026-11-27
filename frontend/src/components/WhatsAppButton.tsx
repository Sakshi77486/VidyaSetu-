import { MessageCircle } from 'lucide-react';
import { CONFIG } from '../config.js';

export function WhatsAppButton() {
  const text = encodeURIComponent(
    `Hello ${CONFIG.brandName}, I would like to know more about home tuition in ${CONFIG.city}.`
  );
  const href = `https://wa.me/${CONFIG.whatsapp}?text=${text}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 shadow-lg transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="text-sm font-semibold hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
