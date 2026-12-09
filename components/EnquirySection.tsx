'use client';
import { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone, ArrowRight } from 'lucide-react';
import { PROMANAGE_CONTACT, formatWhatsAppEnquiryDraft, getWhatsAppUrl } from '@/lib/whatsapp';
import { trackContact } from '@/lib/analytics';
export default function EnquirySection() {
  const [data,setData]=useState({name:'',service:'Interior Design',location:'',budget:'',message:''});
  const [draft,setDraft]=useState('');
  function openDraft(message:string) { trackContact('whatsapp','enquiry_form');window.open(getWhatsAppUrl(message),'_blank','noopener,noreferrer'); }
  function clearFieldError(event: React.FormEvent<HTMLFormElement>) {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      event.target.setCustomValidity('');
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const requiredFields = [
      { name: 'name', value: data.name, error: 'Enter your name.' },
      { name: 'location', value: data.location, error: 'Enter your project location.' },
      { name: 'message', value: data.message, error: 'Enter your project details.' },
    ];
    for (const { name, value, error } of requiredFields) {
      if (value.trim()) continue;
      const field = event.currentTarget.elements.namedItem(name);
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        field.setCustomValidity(error);
        field.reportValidity();
      }
      return;
    }
    const message = formatWhatsAppEnquiryDraft(data);
    setDraft(message);
    openDraft(message);
  }
  return <section className="section"><div className="container contact-grid"><div className="contact-info"><p className="eyebrow">Get in Touch</p><h2>Let&apos;s discuss<br />your project.</h2><p className="section-copy">Planning a home renovation, office fit-out or building maintenance work? Share your ideas with Benedict Tan.</p><div className="contact-item"><Phone size={25} aria-hidden="true" /><div><p>Phone & WhatsApp</p><a href="tel:+60163281581">{PROMANAGE_CONTACT.phoneDisplay}</a><p>Benedict Tan, Managing Director</p></div></div><div className="contact-item"><Mail size={25} aria-hidden="true" /><div><p>Email Address</p><a href={`mailto:${PROMANAGE_CONTACT.email}`}>{PROMANAGE_CONTACT.email}</a></div></div><div className="contact-item"><MapPin size={25} aria-hidden="true" /><div><p>Office Address</p><p style={{fontSize:19,color:'var(--ink)'}}>{PROMANAGE_CONTACT.address}</p><a className="address-link" href={PROMANAGE_CONTACT.googleMapsUrl} target="_blank" rel="noopener noreferrer">View on Google Maps ↗</a></div></div></div><form className="enquiry-form" onSubmit={submit} onInput={clearFieldError}><h2>WhatsApp Enquiry Form</h2><p>Tell us about your space. We&apos;ll prepare a message for you to review and send on WhatsApp.</p><div className="form-field"><label htmlFor="enquiry-name">Your Name <span>*</span></label><input id="enquiry-name" name="name" autoComplete="name" required value={data.name} onChange={e=>setData({...data,name:e.target.value})} placeholder="Your name" maxLength={120} /></div><div className="form-field"><label htmlFor="enquiry-service">Service Required <span>*</span></label><select id="enquiry-service" name="service" value={data.service} onChange={e=>setData({...data,service:e.target.value})}>{['Interior Design','Renovation & Repairs','Construction Works','Project Management','Building Maintenance & Repairs (JMB / MC)','Commercial / Office Fit-Out','General Enquiry'].map(item=><option key={item}>{item}</option>)}</select></div><div className="form-field"><label htmlFor="enquiry-location">Project Location / Area <span>*</span></label><input id="enquiry-location" name="location" required value={data.location} onChange={e=>setData({...data,location:e.target.value})} placeholder="e.g. Petaling Jaya, Subang or Kuala Lumpur" maxLength={240} /></div><div className="form-field"><label htmlFor="enquiry-budget">Estimated Budget <span>(Optional)</span></label><input id="enquiry-budget" name="budget" value={data.budget} onChange={e=>setData({...data,budget:e.target.value})} placeholder="e.g. RM 50,000 or open for discussion" maxLength={120} /></div><div className="form-field"><label htmlFor="enquiry-message">Project Details <span>*</span></label><textarea id="enquiry-message" name="message" required value={data.message} onChange={e=>setData({...data,message:e.target.value})} placeholder="Tell us about your property, the work required and your preferred timeline." maxLength={3000} /></div><button type="submit" className="button button-gold"><MessageCircle size={22} aria-hidden="true" />Continue on WhatsApp <ArrowRight size={21} aria-hidden="true" /></button><p className="form-note">You send the message yourself in WhatsApp.</p>{draft&&<div className="draft-ready" role="status"><p>Your enquiry is ready. If WhatsApp didn&apos;t open, use the button below.</p><button type="button" className="text-link" style={{background:'none',border:0,padding:0,font:'inherit',cursor:'pointer'}} onClick={()=>openDraft(draft)}>Open your WhatsApp enquiry <ArrowRight size={20} aria-hidden="true" /></button></div>}</form></div></section>;
}
