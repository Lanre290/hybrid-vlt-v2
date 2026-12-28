const P = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".6" /></>,
  tiktok: <path d="M14 3v11.2a3.8 3.8 0 1 1-3.8-3.8M14 3c.3 2.4 2 4.1 4.5 4.3" />,
  whatsapp: <><path d="M4 20l1.2-4.1A8.5 8.5 0 1 1 8.3 19z" /><path d="M9 8.5c.3 3 2.6 5.8 6 6.5l1-1.5-2-1-1 .8c-.9-.4-1.8-1.3-2.3-2.3l.8-1-1-2z" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 7 8.5 6 8.5-6" /></>,
};
export default function Icon({ n }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {P[n]}
    </svg>
  );
}
