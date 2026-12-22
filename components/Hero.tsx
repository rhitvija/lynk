import DemoCopyButton from "@/components/DemoCopyButton";

export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <p className="eyebrow">A SMARTER WAY TO SHARE</p>

        <h1>
          Less link.
          <br />
          <em>More meaning.</em>
        </h1>

        <p className="hero-text">
          Turn long, messy URLs into clean little links. Share with confidence
          and keep track of every click along the way.
        </p>

        <div className="hero-buttons">
          <a href="#dashboard" className="primary-btn">
            Shorten a link ↗
          </a>
          <a href="#features" className="secondary-btn">
            Explore features →
          </a>
        </div>

        <p className="hero-note">● Simple, thoughtful link management.</p>
      </div>

      <div className="hero-visual">
        <div className="visual-circle" />

        <div className="preview-card back-card">
          <small>YOUR ORIGINAL URL</small>
          <div className="skeleton" />
          <div className="skeleton short" />
        </div>

        <div className="preview-card front-card">
          <small>YOUR SHORT LINK</small>
          <h2>
            lynk.to/<span>hello24</span>
          </h2>
          <div className="preview-bottom">
            <span>✓ Ready to share</span>
            <DemoCopyButton />
          </div>
        </div>

        <div className="floating-tag">↗ Made to be shared</div>
      </div>
    </section>
  );
}
