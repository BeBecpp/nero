import { socialLinks } from '@/lib/data';

export function Footer() {
  return (
    <footer>
      <div className="footer-main">
        <div>
          <b>NERO_404</b>
          <p>Founder portfolio · AI · defensive security · robotics · product systems</p>
        </div>
        <div className="footer-links">
          {socialLinks.slice(0, 6).map((link) => (
            <a href={link.url} key={link.name} target="_blank" rel="noreferrer">{link.name}</a>
          ))}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Bayarbayasgalan Enkhtulga · Darkhan, Mongolia</span>
        <span>bayarbayasgalanbb@gmail.com · +976 8619 5522</span>
      </div>
    </footer>
  );
}
