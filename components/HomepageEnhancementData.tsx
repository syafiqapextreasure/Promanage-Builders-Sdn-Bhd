import { ChevronLeft, ChevronRight, MessageCircle, X } from 'lucide-react';
import { FEATURED_PROJECTS } from '@/data/portfolio-data';
import { GA_MEASUREMENT_ID } from '@/lib/analytics';
import { getWhatsAppUrl } from '@/lib/whatsapp';

export default function HomepageEnhancementData() {
  const projects = FEATURED_PROJECTS.map(project => ({
    ...project,
    enquiry: getWhatsAppUrl(`Hello Benedict Tan, I would like to discuss a project similar to ${project.title}.`),
  }));
  return <>
    <script id="featured-project-data" type="application/json" data-measurement-id={GA_MEASUREMENT_ID}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(projects).replace(/</g, '\\u003c') }} />
    <template id="project-lightbox-template">
      <dialog className="project-dialog" aria-labelledby="homepage-project-title">
        <div className="lightbox-inner">
          <div className="lightbox-header"><div><h2 id="homepage-project-title" /><p /></div>
            <button className="circle-control" type="button" autoFocus aria-label="Close project gallery"><X aria-hidden="true" /></button>
          </div>
          <div className="lightbox-image"><img alt="" /></div>
          <div className="lightbox-controls">
            <button type="button" className="circle-control" aria-label="Previous project image"><ChevronLeft aria-hidden="true" /></button>
            <span aria-live="polite" />
            <button type="button" className="circle-control" aria-label="Next project image"><ChevronRight aria-hidden="true" /></button>
          </div>
          <div className="lightbox-thumbnails" aria-label="Choose a project image" />
          <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer" className="button button-gold lightbox-enquiry"><MessageCircle size={22} aria-hidden="true" />Enquire About a Similar Project</a>
        </div>
      </dialog>
    </template>
  </>;
}
