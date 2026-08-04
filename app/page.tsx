import ContactForm from "@/components/ContactForm";
import PortfolioGallery from "@/components/PortfolioGallery";
import { getProfile, getProjects } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [projects, profile] = await Promise.all([getProjects(), getProfile()]);
  const socials = [
    profile.github_url ? { label: "GitHub", url: profile.github_url } : null,
    profile.linkedin_url ? { label: "LinkedIn", url: profile.linkedin_url } : null,
    profile.upwork_url ? { label: "Upwork", url: profile.upwork_url } : null,
  ].filter(Boolean) as Array<{ label: string; url: string }>;

  return (
    <main>
      <header className="site-header">
        <a className="logo" href="#top">ELI<span>VISUALS</span></a>
        <nav aria-label="Main navigation">
          <a href="#work">Work</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <a className="header-cta" href="#contact">Start a project</a>
      </header>

      <section className="hero section-shell" id="top">
        <div className="hero-copy">
          <p className="availability"><i /> {profile.availability}</p>
          <p className="eyebrow">E-commerce video editing · AI creative production</p>
          <h1>I edit videos that <em>stop the scroll</em> and move viewers to buy.</h1>
          <p className="hero-description">{profile.headline}. Direct-response pacing, realistic AI visuals, thoughtful B-roll, sound design, and clean mobile-first delivery.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">View selected work</a>
            {profile.resume_url ? (
              <a className="button button-secondary" href={profile.resume_url} target="_blank">Download resume ↗</a>
            ) : (
              <a className="button button-secondary" href="#about">View experience</a>
            )}
          </div>
          <div className="hero-proof">
            <div><strong>VSL</strong><span>Hooks, pacing, CTA structure</span></div>
            <div><strong>Classic</strong><span>UGC, product ads, social cuts</span></div>
            <div><strong>Animation</strong><span>AI visuals, medical, product scenes</span></div>
          </div>
        </div>

        <div className="hero-visual" aria-label="Video editing portfolio preview">
          <div className="visual-grid" />
          <div className="floating-label label-one">9:16 vertical-first</div>
          <div className="floating-label label-two">AI + human editing</div>
          <div className="phone-frame">
            <div className="phone-speaker" />
            <div className="phone-video">
              <img src="/posters/vsl.svg" alt="VSL portfolio sample" />
              <span className="phone-tag">DIRECT RESPONSE</span>
              <span className="phone-play">▶</span>
            </div>
          </div>
          <div className="timeline-card">
            <div className="timeline-top"><span>EDIT TIMELINE</span><i /></div>
            <div className="timeline-track"><b /><b /><b /><b /><b /></div>
            <div className="timeline-wave">▁▂▃▆▃▂▅▇▅▂▁▃▆▅▂▁</div>
          </div>
        </div>
      </section>

      <section className="logo-strip" aria-label="Editing specialties">
        <span>DIRECT RESPONSE</span><i />
        <span>AI VISUALS</span><i />
        <span>B-ROLL STRATEGY</span><i />
        <span>SOUND DESIGN</span><i />
        <span>MOBILE-FIRST EDITING</span>
      </section>

      <section className="portfolio-section section-shell" id="work">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Selected work</p>
            <h2>One portfolio. Three clear editing styles.</h2>
          </div>
          <p>Filter the projects by VSL, Classic, or Animation so clients can quickly find the style they need.</p>
        </div>
        <PortfolioGallery projects={projects} />
      </section>

      <section className="services-section section-shell" id="services">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Services</p>
            <h2>Built for e-commerce teams that need consistent creative output.</h2>
          </div>
        </div>
        <div className="service-grid">
          <article>
            <span>01</span>
            <h3>VSL Editing</h3>
            <p>Hook-first structure, persuasive pacing, pattern interrupts, problem-solution storytelling, proof, offer, and CTA.</p>
            <ul><li>Long-form and short VSLs</li><li>B-roll mapping</li><li>Caption and sound design</li></ul>
          </article>
          <article>
            <span>02</span>
            <h3>Classic E-commerce Ads</h3>
            <p>Clean product storytelling for UGC, testimonials, demonstrations, listicles, and social media ad variations.</p>
            <ul><li>9:16, 1:1, and 16:9</li><li>Multiple hooks and endings</li><li>Platform-ready exports</li></ul>
          </article>
          <article>
            <span>03</span>
            <h3>AI Animation</h3>
            <p>Natural-looking AI scenes, medical visuals, product demonstrations, avatar sequences, and realistic transitions.</p>
            <ul><li>Prompt development</li><li>VEO-ready sequences</li><li>Compositing and refinement</li></ul>
          </article>
        </div>
      </section>

      <section className="process-section section-shell">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Workflow</p>
            <h2>A clear process from raw assets to final delivery.</h2>
          </div>
        </div>
        <div className="process-grid">
          <article><span>01</span><h3>Creative brief</h3><p>I review the offer, audience, references, script, brand rules, and target platform.</p></article>
          <article><span>02</span><h3>First edit</h3><p>I build the hook, pacing, visuals, B-roll, animation, captions, music, and sound design.</p></article>
          <article><span>03</span><h3>Feedback</h3><p>You receive an organized review link so revisions are specific and easy to track.</p></article>
          <article><span>04</span><h3>Delivery</h3><p>Final exports are prepared in the correct aspect ratios, file formats, and variations.</p></article>
        </div>
      </section>

      <section className="about-section section-shell" id="about">
        <div className="about-card">
          <div className="about-monogram">EV</div>
          <div className="about-copy">
            <p className="eyebrow">About {profile.full_name}</p>
            <h2>{profile.headline}</h2>
            <p>{profile.about}</p>
            <div className="about-details">
              <span>{profile.location}</span>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
              {profile.phone && <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>{profile.phone}</a>}
            </div>
            {socials.length > 0 && (
              <div className="social-links">
                {socials.map((social) => <a key={social.label} href={social.url} target="_blank">{social.label} ↗</a>)}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="contact-section section-shell" id="contact">
        <div className="contact-intro">
          <p className="eyebrow">Start a project</p>
          <h2>Send the brief. I’ll help shape the edit.</h2>
          <p>Share your product, script, target platform, references, deadline, and number of deliverables. Your message is emailed directly and saved in the private dashboard.</p>
          <div className="contact-direct">
            <span>Prefer direct email?</span>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </div>
        </div>
        <ContactForm />
      </section>

      <footer className="site-footer section-shell">
        <a className="logo" href="#top">ELI<span>VISUALS</span></a>
        <p>© 2026 {profile.full_name}. E-commerce video editing and AI creative production.</p>
        <a href="/admin">Admin</a>
      </footer>
    </main>
  );
}
