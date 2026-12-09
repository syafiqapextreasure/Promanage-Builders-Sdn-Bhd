import Link from 'next/link';
import { MapPin, Phone } from 'lucide-react';
import Logo from './Logo';
import { PROMANAGE_CONTACT } from '@/lib/whatsapp';
import CIDBBadge from './CIDBBadge';
export default function Footer() {
  return <footer className="site-footer"><div className="container"><div className="footer-main"><Link prefetch={false} href="/" aria-label="Promanage Builders home"><Logo variant="light" showRegistration={false} size="sm" secondaryName="Promanage ABNB Resources" /></Link><nav aria-label="Footer navigation"><Link prefetch={false} href="/#about">About</Link><Link prefetch={false} href="/services">Services</Link><Link prefetch={false} href="/portfolio">Portfolio</Link><Link prefetch={false} href="/contact">Contact</Link></nav><div className="footer-contact"><a href="tel:+60163281581"><Phone size={18} aria-hidden="true" />{PROMANAGE_CONTACT.phoneDisplay}</a><a href={PROMANAGE_CONTACT.googleMapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={18} aria-hidden="true" />{PROMANAGE_CONTACT.addressLocality}, {PROMANAGE_CONTACT.addressRegion}</a></div></div><div className="footer-bottom"><p>© {new Date().getFullYear()} Promanage Builders Sdn Bhd.</p><p>202401013030 (1558880-H)</p><CIDBBadge /><p>Beautiful spaces. Thoughtfully built.</p></div></div></footer>;
}

