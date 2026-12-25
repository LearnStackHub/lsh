import SEOHead from '../components/SEOHead';
import ArenaApp from '../arena';

export default function ArenaPage() {
  return (
    <>
      <SEOHead
        title="Code Tracks | LearnStackHub"
        description="Hands-on coding practice from HTML to Spring Boot and Spring AI — live preview, automated checks, progress saved in your browser."
      />
      <div className="code-tracks-page" style={{ maxWidth: 1280, margin: '0 auto', padding: '0 1.25rem 1.5rem' }}>
        <ArenaApp />
      </div>
    </>
  );
}