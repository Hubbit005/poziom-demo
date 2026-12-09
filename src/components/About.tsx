import {about} from '../content';
import {ArcSection} from './ArcSection';
import {TimelapseGuide} from './TimelapseGuide';

/**
 * "O firmie": a white card that slides up over the pinned hero. Below the
 * text sits the time-lapse guide.
 */
export function About() {
  return (
    <ArcSection id="o-firmie" labelledBy="o-firmie-title" tone="white" first>
      <div className="about-inner">
        <div className="about-cols">
          <div>
            <p className="about-label">{about.label}</p>
            <h2 id="o-firmie-title" className="about-title">
              {about.title.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
          </div>
          <div>
            <p className="about-text">{about.text}</p>
          </div>
        </div>
        <ul className="about-perks">
          {about.perks.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <TimelapseGuide />
      </div>
    </ArcSection>
  );
}
