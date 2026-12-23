/**
 * The same page as an unguided agent tends to ship it: purple-to-blue gradient, gradient text,
 * glass cards, emoji for icons. A specimen, so it is hidden from assistive tech and can't be
 * focused; its look lives in styles/home.css, away from the site's own tokens.
 */
export function GenericHero() {
  return (
    <div data-slot="generic-hero" aria-hidden inert>
      <div data-part="nav">
        <b>⚡ YourApp</b>
        <span>Features</span>
        <span>Pricing</span>
        <span>About</span>
        <i>Get Started</i>
      </div>
      <div data-part="main">
        <div data-part="copy">
          <span data-part="pill">✨ AI-Powered Design Skills</span>
          <p data-part="title">
            Supercharge Your Agent’s Design <em>🚀</em>
          </p>
          <p data-part="sub">
            Unlock the power of beautiful, seamless interfaces with next-generation skills.
          </p>
          <div data-part="actions">
            <i>Get Started Free →</i>
            <span>Learn More</span>
          </div>
        </div>
        <div data-part="panel">
          <div data-part="panel-head">
            <em>🎨</em>
            <div>
              <b>Design Score</b>
              <span>Powered by AI ✨</span>
            </div>
          </div>
          <div data-part="bars">
            {[52, 78, 64, 92, 71, 100].map((height) => (
              <u key={height} style={{ height: `${height}%` }} />
            ))}
          </div>
          <div data-part="chips">
            <span>🔥 Trending</span>
            <span>💎 Premium</span>
          </div>
        </div>
      </div>
      <div data-part="cards">
        {[
          ['⚡', 'Lightning Fast', 'Ship stunning designs in seconds.'],
          ['🎯', 'Pixel Perfect', 'Every detail, effortlessly refined.'],
          ['🚀', 'Seamless Scale', 'Grows with your ambitious vision.'],
        ].map(([icon, title, text]) => (
          <div key={title}>
            <em>{icon}</em>
            <b>{title}</b>
            <span>{text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
