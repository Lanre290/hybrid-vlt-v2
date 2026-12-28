// ============================================================
//  ADD YOUR WORK HERE. Each project is one object. Copy a block.
//  image: "/images/your-file.jpg"  (put the file in public/images)
//  video: "/videos/your-file.mp4"  (optional, put it in public/videos)
//  service: an id from services.js, used by "Book a shoot like this".
//  Leave image "" to show a labelled placeholder.
// ============================================================
export const categories = {
  photography: ["Event Photography", "Portrait Photography", "Editorial and Lifestyle Photography"],
  videography: ["Brand Videography", "Personal Cinematic Reels", "Event Video Coverage", "Personal Content Creation"],
};

const d = "Placeholder project. Replace this with a short description of the brief, your approach and what you delivered.";

export const projects = [
  { id: "p1", title: "Placeholder: Event Story", type: "photography", category: "Event Photography", service: "event-photo", description: d, date: "", image: "", video: "" },
  { id: "p2", title: "Placeholder: Portrait Series", type: "photography", category: "Portrait Photography", service: "portrait", description: d, date: "", image: "", video: "" },
  { id: "p3", title: "Placeholder: Brand Film", type: "videography", category: "Brand Videography", service: "brand-video", description: d, date: "", image: "", video: "" },
  { id: "p4", title: "Placeholder: Editorial Shoot", type: "photography", category: "Editorial and Lifestyle Photography", service: "editorial", description: d, date: "", image: "", video: "" },
  { id: "p5", title: "Placeholder: Cinematic Reel", type: "videography", category: "Personal Cinematic Reels", service: "reels", description: d, date: "", image: "", video: "" },
  { id: "p6", title: "Placeholder: Event Highlight Film", type: "videography", category: "Event Video Coverage", service: "event-video", description: d, date: "", image: "", video: "" },
  { id: "p7", title: "Placeholder: Lifestyle Frames", type: "photography", category: "Editorial and Lifestyle Photography", service: "editorial", description: d, date: "", image: "", video: "" },
  { id: "p8", title: "Placeholder: Creator Content", type: "videography", category: "Personal Content Creation", service: "content", description: d, date: "", image: "", video: "" },
];
