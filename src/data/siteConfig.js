// ============================================================
//  EDIT THIS FILE: your contact details, socials and key media.
//  Everything marked PLACEHOLDER must be replaced with real info.
// ============================================================
export const siteConfig = {
  brand: "HYBRID.VLT",
  tagline: "Still moments. Moving stories.",

  // WhatsApp number: international format, digits only, NO plus sign or spaces.
  // Nigerian example: 08012345678 becomes 2348012345678
  whatsappNumber: "234XXXXXXXXXX", // PLACEHOLDER

  email: "hello@your-domain.com", // PLACEHOLDER

  social: {
    instagram: "https://instagram.com/YOUR_HANDLE", // PLACEHOLDER
    tiktok: "https://www.tiktok.com/@YOUR_HANDLE", // PLACEHOLDER
    // Optional extras, e.g. { label: "YouTube", url: "https://youtube.com/@yourchannel" }
    extra: [],
  },

  // Leave "" to show a placeholder. Files go in the /public folder.
  hero: {
    video: "", // e.g. "/videos/showreel.mp4" (muted loop, keep it under ~15MB)
    poster: "", // e.g. "/images/hero-poster.jpg"
    image: "/images/IMG_6419.jpg", // e.g. "/images/hero.jpg" (used when there is no video)
  },
  about: { image: "" }, // e.g. "/images/about.jpg"
};

export const isWhatsAppReady = /^\d{8,15}$/.test(siteConfig.whatsappNumber);
export const isEmailReady = !/your-domain|example\./.test(siteConfig.email);
export const waLink = (text = "") =>
  `https://wa.me/${siteConfig.whatsappNumber}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
