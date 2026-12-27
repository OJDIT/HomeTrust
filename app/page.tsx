import Link from "next/link";
import { Brand } from "@/components/brand";

const benefits = [
  ["01", "Find homes with more confidence", "Explore property listings with transparent details and a clear trust process."],
  ["02", "Keep rent organized", "Bring properties, units, leases, and rent records into one workspace."],
  ["03", "Connect with local artisans", "Discover service providers and manage requests in one place."],
];

export default function HomePage() {
  return <>
    <header className="container topbar">
      <Brand />
      <nav className="nav" aria-label="Main navigation"><a href="#homes">Find a home</a><a href="#rent">Manage rent</a><a href="#artisans">Hire an artisan</a><a href="#trust">Trust &amp; safety</a></nav>
      <div className="nav-actions"><Link className="button button-outline" href="/login">Sign in</Link><Link className="button button-primary" href="/signup">Get started</Link></div>
    </header>
    <main>
      <section className="hero"><div className="container hero-grid">
        <div><span className="eyebrow"><i className="eyebrow-dot"/>A better way to manage home</span><h1>Home decisions, with more trust.</h1><p className="hero-copy">Find a home, manage rent, and hire with confidence. HomeTrust brings the essential parts of renting and home services together for Nigeria.</p><div className="hero-actions"><Link href="/signup" className="button button-primary">Create your free account <span aria-hidden="true">→</span></Link><Link href="/login" className="button button-outline">Explore your workspace</Link></div><p className="hero-foot">Built for landlords, tenants, property seekers, and artisans.</p></div>
        <div className="preview-card" aria-label="Rent management feature preview"><div className="preview-top"><span>Rent workspace</span><span className="badge">Organized</span></div><p className="preview-total">One place for property and rent records</p><div className="preview-amount">Home, made simpler</div><div className="preview-list"><div className="preview-row"><span><strong>Properties &amp; units</strong><small>Keep your portfolio together</small></span><b>Manage →</b></div><div className="preview-row"><span><strong>Leases &amp; invoices</strong><small>Know what is due and when</small></span><b>Track →</b></div><div className="preview-row"><span><strong>Service requests</strong><small>Coordinate help for your home</small></span><b>Connect →</b></div></div></div>
      </div></section>
      <section className="section" id="homes"><div className="container"><div className="section-heading"><span className="eyebrow">One platform, useful every day</span><h2>Home life works better when the details are clear.</h2><p>Start with the tools you need today, with a secure foundation for the next steps.</p></div><div className="feature-grid">{benefits.map(([n,title,copy])=><article className="feature" key={n}><div className="feature-icon">{n}</div><h3>{title}</h3><p>{copy}</p></article>)}</div></div></section>
      <section className="section section-muted" id="trust"><div className="container"><div className="section-heading"><span className="eyebrow">Our promise</span><h2>Trust should be visible, and earned.</h2><p>Verification and payment states will only appear when a review or provider confirmation has actually been recorded. We are building the safeguards alongside the product.</p><Link className="button button-outline" href="/signup">Join HomeTrust</Link></div></div></section>
    </main>
    <footer className="container footer"><span>© {new Date().getFullYear()} HomeTrust by TheArkitecktsHub</span><span>Find a Home. Manage Rent. Hire with Confidence.</span></footer>
  </>;
}
