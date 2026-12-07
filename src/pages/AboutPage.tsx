import {ArrowLeft} from 'lucide-react';
import {useNavigate} from 'react-router-dom';
import {AboutIntro} from '../components/AboutIntro';
import {CTA} from '../components/CTA';
import {ExperienceTimeline} from '../components/ExperienceTimeline';
import {PageTransition} from '../components/PageTransition';
import {PublicEmptyState} from '../components/PublicStateBlocks';
import {SectionHeading} from '../components/SectionHeading';
import {SkillGroups} from '../components/SkillGroups';
import {SocialLinks} from '../components/SocialLinks';
import {usePortfolioContent} from '../context/PortfolioContext';

interface AboutPageProps {
  onOpenResume: () => void;
}

export function AboutPage({onOpenResume}: AboutPageProps) {
  const {about, aboutLoading} = usePortfolioContent();
  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.state && typeof window.history.state.idx === 'number' && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <PageTransition>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 pb-8 md:pt-14 space-y-12 sm:space-y-16 md:space-y-24">
        <div>
          <button
            type="button"
            onClick={handleBack}
            className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:border-ink/25 hover:text-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back</span>
          </button>

          {/* Identity, Introduction & Journey */}
          <AboutIntro />
        </div>

        {/* Experience Timeline */}
        <section>
          <SectionHeading
            index="01"
            title="Experience"
            subtitle="Remote engineering internship and independent full-stack software delivery."
          />
          <div className="mt-8">
            <ExperienceTimeline />
          </div>
        </section>

        {/* Interactive Skill Groups */}
        <section>
          <SectionHeading
            index="02"
            title="Technical Stack & AI Automation"
            subtitle="Select an engineering layer to inspect languages, frameworks, databases, automation platforms, and deployment tools."
          />
          <div className="mt-8">
            <SkillGroups />
          </div>
        </section>

        {/* Education & Milestones */}
        <section>
          <SectionHeading
            index="03"
            title="Education & Milestones"
            subtitle="Verified academic foundation and engineering deliverables."
          />

          {aboutLoading && !about ? (
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 h-56 rounded-2xl border border-hairline bg-surface animate-pulse" />
              <div className="lg:col-span-7 h-56 rounded-2xl border border-hairline bg-surface animate-pulse" />
            </div>
          ) : !about ? (
            <div className="mt-8">
              <PublicEmptyState
                title="Education & Milestones Unavailable"
                description="Profile education details will appear once the About profile is published."
              />
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 rounded-2xl border border-hairline bg-surface p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-xs text-accent">Education</p>
                  <h3 className="mt-2 font-display text-xl font-semibold text-ink">
                    {about.educationTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                    {about.educationDetail}
                  </p>
                </div>
                {about.educationNote && (
                  <p className="mt-6 border-t border-hairline pt-4 text-xs text-ink-subtle">
                    {about.educationNote}
                  </p>
                )}
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
                <p className="font-mono text-xs text-accent">Selected Milestones</p>
                {about.milestones.length === 0 ? (
                  <p className="mt-4 text-sm text-ink-subtle">
                    No milestones added yet.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-hairline">
                    {about.milestones.map((milestone, idx) => (
                      <li
                        key={`${idx}-${milestone.slice(0, 24)}`}
                        className="flex items-start gap-4 py-3.5 first:pt-0 last:pb-0 text-sm leading-relaxed text-ink-muted"
                      >
                        <span className="font-mono text-xs tabular-nums text-ink-subtle pt-0.5">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{milestone}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Social Links & Resume */}
        <section>
          <SectionHeading
            index="04"
            title="Connect & Resume"
            subtitle="Direct channels for engineering opportunities, remote teams, and technical collaboration."
          />
          <div className="mt-8">
            <SocialLinks onOpenResume={onOpenResume} layout="grid" />
          </div>
        </section>
      </div>

      <CTA onOpenResume={onOpenResume} />
    </PageTransition>
  );
}
