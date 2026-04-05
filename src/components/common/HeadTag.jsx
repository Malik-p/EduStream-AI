import { Helmet } from "react-helmet";

export default function HeadTag({ 
  title = "EduStream AI | Future of Learning", 
  description = "Master tech, design, and freelancing with EduStream AI's expert-led courses and AI tutor support." 
}) {
  return (
    <Helmet>
      <meta charSet="utf-8" />
      <title>{title}</title>
      <meta name="description" content={description} />
      
      {/* Social Media Meta Tags (Open Graph) - Makes your links look good on WhatsApp/LinkedIn */}
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
      
      {/* Viewport for mobile responsiveness */}
      <meta name="viewport" content="width=device-width, initial-scale=1" />
    </Helmet>
  );
}