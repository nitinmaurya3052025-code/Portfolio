import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { runJournalPageTurn } from '../animations/journalPageTurn.js';
import {
  ABOUT_CONTENT,
  ACHIEVEMENTS_CONTENT,
  CERTIFICATIONS_CONTENT,
  CHAPTERS,
  CONTACT_CONTENT,
  EDUCATION_CONTENT,
  PORTFOLIO_OWNER,
  PROJECTS_CONTENT,
  SKILLS_CONTENT,
} from '../data/portfolioContent.js';
import '../styles/bookJournal.css';

function IndexLeftPage({ onStartReading }) {
  return (
    <div className="journal-page-inner journal-frontispiece">
      <header className="journal-folio-head">
        <span className="journal-folio-tag">EX LIBRIS · PORTFOLIO FOLIO</span>
        <span className="journal-page-number">p. i</span>
      </header>

      <div className="journal-frontispiece-body">
        <div className="journal-emblem" aria-hidden="true">
          <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.6" />
            <circle cx="32" cy="32" r="22" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.4" />
            <path d="M32 8L35.5 28.5L56 32L35.5 35.5L32 56L28.5 35.5L8 32L28.5 28.5L32 8Z" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="32" cy="32" r="3" fill="currentColor" />
          </svg>
        </div>

        <p className="journal-exlibris-eyebrow">THE CHRONICLE OF</p>
        <h2 className="journal-exlibris-name">{PORTFOLIO_OWNER.name}</h2>
        <div className="journal-ornament-rule" aria-hidden="true" />
        <p className="journal-exlibris-sub">{PORTFOLIO_OWNER.degreeSummary}</p>

        <p className="journal-exlibris-note">
          Within these aged parchment leaves lies a curated record of academic
          foundations, technical craft, software systems, and verified
          milestones. Select any chapter on the facing index to turn directly to
          its pages.
        </p>

        <button
          type="button"
          className="journal-begin-btn"
          onClick={onStartReading}
        >
          <span>Begin at Chapter 01</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <footer className="journal-folio-foot">
        <span>ANTIQUE STUDY EDITION</span>
      </footer>
    </div>
  );
}

function IndexRightPage({ onSelectChapter }) {
  return (
    <div className="journal-page-inner">
      <header className="journal-folio-head">
        <span className="journal-folio-tag">TABLE OF CONTENTS</span>
        <span className="journal-page-number">p. ii</span>
      </header>

      <h2 className="journal-chapter-heading">Book Index</h2>
      <div className="journal-heading-rule" aria-hidden="true" />
      <p className="journal-index-lead">
        Choose a chapter to open its folio spread:
      </p>

      <nav className="journal-toc-list" aria-label="Portfolio book chapters">
        {CHAPTERS.map((chapter, index) => (
          <button
            key={chapter.id}
            type="button"
            className="journal-toc-item"
            onClick={() => onSelectChapter(index)}
          >
            <span className="journal-toc-numeral">{chapter.number}</span>
            <span className="journal-toc-text">
              <span className="journal-toc-title">{chapter.title}</span>
              <span className="journal-toc-sub">{chapter.subtitle}</span>
            </span>
            <span className="journal-toc-dots" aria-hidden="true" />
            <span className="journal-toc-action" aria-hidden="true">
              Turn →
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
}

function ChapterSpreadContent({ chapter }) {
  switch (chapter.id) {
    case 'about':
      return (
        <>
          <div className="journal-page journal-page-left">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">
                  CHAPTER {chapter.number} · {chapter.roman}
                </span>
                <span className="journal-page-number">
                  p. {chapter.leftPageNum}
                </span>
              </header>

              <h2 className="journal-chapter-heading">{chapter.title}</h2>
              <div className="journal-heading-rule" aria-hidden="true" />
              <p className="journal-subheading">{ABOUT_CONTENT.name}</p>
              <p className="journal-lead-line">{ABOUT_CONTENT.headline}</p>

              <div className="journal-prose">
                {ABOUT_CONTENT.paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className={idx === 0 ? 'journal-dropcap' : undefined}
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="journal-page journal-page-right">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">ENGINEERING FOCUS</span>
                <span className="journal-page-number">
                  p. {chapter.rightPageNum}
                </span>
              </header>

              <h3 className="journal-section-title">Craft &amp; Principles</h3>
              <div className="journal-pillars-list">
                {ABOUT_CONTENT.pillars.map((pillar) => (
                  <article key={pillar.label} className="journal-pillar-item">
                    <h4 className="journal-pillar-title">{pillar.label}</h4>
                    <p className="journal-pillar-detail">{pillar.detail}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </>
      );

    case 'education':
      return (
        <>
          <div className="journal-page journal-page-left">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">
                  CHAPTER {chapter.number} · {chapter.roman}
                </span>
                <span className="journal-page-number">
                  p. {chapter.leftPageNum}
                </span>
              </header>

              <h2 className="journal-chapter-heading">{chapter.title}</h2>
              <div className="journal-heading-rule" aria-hidden="true" />

              <div className="journal-plaque">
                <p className="journal-plaque-label">INSTITUTION</p>
                <h3 className="journal-plaque-title">
                  {EDUCATION_CONTENT.institution}
                </h3>
                <div className="journal-ornament-rule" aria-hidden="true" />
                <p className="journal-plaque-degree">
                  {EDUCATION_CONTENT.degree}
                </p>
              </div>
            </div>
          </div>

          <div className="journal-page journal-page-right">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">ACADEMIC RECORD</span>
                <span className="journal-page-number">
                  p. {chapter.rightPageNum}
                </span>
              </header>

              <h3 className="journal-section-title">Academic Standing</h3>
              <div className="journal-ledger-stats">
                <div className="journal-ledger-stat">
                  <span className="journal-stat-label">CURRENT SEMESTER</span>
                  <span className="journal-stat-value">
                    {EDUCATION_CONTENT.semester}
                  </span>
                </div>
                <div className="journal-ledger-stat">
                  <span className="journal-stat-label">CUMULATIVE CGPA</span>
                  <span className="journal-stat-value">
                    {EDUCATION_CONTENT.cgpa}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      );

    case 'skills': {
      const leftGroups = SKILLS_CONTENT.slice(0, 2);
      const rightGroups = SKILLS_CONTENT.slice(2);
      return (
        <>
          <div className="journal-page journal-page-left">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">
                  CHAPTER {chapter.number} · {chapter.roman}
                </span>
                <span className="journal-page-number">
                  p. {chapter.leftPageNum}
                </span>
              </header>

              <h2 className="journal-chapter-heading">{chapter.title}</h2>
              <div className="journal-heading-rule" aria-hidden="true" />

              <div className="journal-skill-groups">
                {leftGroups.map((group) => (
                  <section key={group.category} className="journal-skill-group">
                    <h3 className="journal-skill-cat">{group.category}</h3>
                    <ul className="journal-skill-tags">
                      {group.items.map((item) => (
                        <li key={item} className="journal-skill-tag">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
          </div>

          <div className="journal-page journal-page-right">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">STACK &amp; TOOLING</span>
                <span className="journal-page-number">
                  p. {chapter.rightPageNum}
                </span>
              </header>

              <div className="journal-skill-groups">
                {rightGroups.map((group) => (
                  <section key={group.category} className="journal-skill-group">
                    <h3 className="journal-skill-cat">{group.category}</h3>
                    <ul className="journal-skill-tags">
                      {group.items.map((item) => (
                        <li key={item} className="journal-skill-tag">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            </div>
          </div>
        </>
      );
    }

    case 'projects': {
      const leadProject = PROJECTS_CONTENT[0];
      const otherProjects = PROJECTS_CONTENT.slice(1);
      const renderProjectEntry = (project) => (
        <article key={project.code} className="journal-project-entry">
          <div className="journal-project-header">
            <span className="journal-project-code">{project.code}</span>
            <h3 className="journal-project-title">{project.title}</h3>
          </div>
          <p className="journal-project-desc">{project.description}</p>
          <p className="journal-project-tech">
            <strong>Technologies:</strong> {project.technologies.join(' · ')}
          </p>
          <ul className="journal-project-features">
            {project.features.map((feat) => (
              <li key={feat}>{feat}</li>
            ))}
          </ul>
          {(project.liveUrl || project.githubUrl) && (
            <div className="journal-project-links">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="journal-ext-link"
                >
                  <span>Live Application</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="journal-ext-link"
                >
                  <span>GitHub Repository</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          )}
        </article>
      );

      return (
        <>
          <div className="journal-page journal-page-left">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">
                  CHAPTER {chapter.number} · {chapter.roman}
                </span>
                <span className="journal-page-number">
                  p. {chapter.leftPageNum}
                </span>
              </header>

              <h2 className="journal-chapter-heading">{chapter.title}</h2>
              <div className="journal-heading-rule" aria-hidden="true" />

              {renderProjectEntry(leadProject)}
            </div>
          </div>

          <div className="journal-page journal-page-right">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">WORKS CONTINUED</span>
                <span className="journal-page-number">
                  p. {chapter.rightPageNum}
                </span>
              </header>

              <div className="journal-projects-stack">
                {otherProjects.map(renderProjectEntry)}
              </div>
            </div>
          </div>
        </>
      );
    }

    case 'achievements':
      return (
        <>
          <div className="journal-page journal-page-left">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">
                  CHAPTER {chapter.number} · {chapter.roman}
                </span>
                <span className="journal-page-number">
                  p. {chapter.leftPageNum}
                </span>
              </header>

              <h2 className="journal-chapter-heading">{chapter.title}</h2>
              <div className="journal-heading-rule" aria-hidden="true" />
              <p className="journal-prose-intro">
                Active participation in technical communities and collaborative
                national engineering challenges alongside undergraduate studies at
                IIIT Pune.
              </p>
            </div>
          </div>

          <div className="journal-page journal-page-right">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">LEDGER ENTRIES</span>
                <span className="journal-page-number">
                  p. {chapter.rightPageNum}
                </span>
              </header>

              <div className="journal-record-list">
                {ACHIEVEMENTS_CONTENT.map((item, idx) => (
                  <article key={item.title} className="journal-record-card">
                    <span className="journal-record-index">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="journal-record-title">{item.title}</h3>
                      <p className="journal-record-note">{item.note}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </>
      );

    case 'certifications':
      return (
        <>
          <div className="journal-page journal-page-left">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">
                  CHAPTER {chapter.number} · {chapter.roman}
                </span>
                <span className="journal-page-number">
                  p. {chapter.leftPageNum}
                </span>
              </header>

              <h2 className="journal-chapter-heading">{chapter.title}</h2>
              <div className="journal-heading-rule" aria-hidden="true" />
              <p className="journal-prose-intro">
                Completed industry credentials strengthening applied Python
                development, relational databases, and SQL querying for
                data-centric software workflows.
              </p>
            </div>
          </div>

          <div className="journal-page journal-page-right">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">ISSUED CREDENTIALS</span>
                <span className="journal-page-number">
                  p. {chapter.rightPageNum}
                </span>
              </header>

              <div className="journal-record-list">
                {CERTIFICATIONS_CONTENT.map((cert) => (
                  <article key={cert.number} className="journal-cert-plaque">
                    <div className="journal-cert-meta">
                      <span>CREDENTIAL {cert.number}</span>
                      <span>{cert.date}</span>
                    </div>
                    <h3 className="journal-cert-title">{cert.title}</h3>
                    <p className="journal-cert-issuer">Issued by {cert.issuer}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </>
      );

    case 'contact':
      return (
        <>
          <div className="journal-page journal-page-left">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">
                  CHAPTER {chapter.number} · {chapter.roman}
                </span>
                <span className="journal-page-number">
                  p. {chapter.leftPageNum}
                </span>
              </header>

              <h2 className="journal-chapter-heading">{chapter.title}</h2>
              <div className="journal-heading-rule" aria-hidden="true" />
              <p className="journal-prose-intro">{CONTACT_CONTENT.note}</p>
            </div>
          </div>

          <div className="journal-page journal-page-right">
            <div className="journal-page-inner">
              <header className="journal-folio-head">
                <span className="journal-folio-tag">EXTERNAL PROFILES</span>
                <span className="journal-page-number">
                  p. {chapter.rightPageNum}
                </span>
              </header>

              <div className="journal-contact-links">
                {CONTACT_CONTENT.links.map((item) => (
                  <a
                    key={item.label}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="journal-contact-card"
                  >
                    <span className="journal-contact-label">{item.label}</span>
                    <span className="journal-contact-handle">{item.handle}</span>
                    <span className="journal-contact-caption">
                      <span>{item.caption}</span>
                      <span aria-hidden="true">Open ↗</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </>
      );

    default:
      return null;
  }
}

/**
 * Interactive antique leather-bound open journal displaying the Table of Contents
 * and all 7 populated portfolio chapters with physical page-turn transitions.
 * `spreadIndex`: -1 for Index, 0..6 for Chapters 01..07.
 */
export function OpenBookJournal({ visible, onCloseBook }) {
  const overlayRef = useRef(null);
  const spreadRef = useRef(null);
  const flipLeafRef = useRef(null);
  const turnCleanupRef = useRef(null);

  const [spreadIndex, setSpreadIndex] = useState(-1);
  const [isTurning, setIsTurning] = useState(false);

  // Fade the interactive open journal smoothly over the open 3D tome
  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(el, {
          opacity: visible ? 1 : 0,
          scale: 1,
          pointerEvents: visible ? 'auto' : 'none',
        });
        return;
      }

      if (visible) {
        gsap.fromTo(
          el,
          { opacity: 0, scale: 0.96 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.65,
            ease: 'power2.out',
            pointerEvents: 'auto',
          }
        );
      } else {
        gsap.to(el, {
          opacity: 0,
          scale: 0.97,
          duration: 0.35,
          ease: 'power2.in',
          pointerEvents: 'none',
        });
      }
    }, el);

    return () => ctx.revert();
  }, [visible]);

  useEffect(() => {
    return () => {
      turnCleanupRef.current?.();
    };
  }, []);

  const navigateToSpread = useCallback(
    (targetIndex) => {
      if (isTurning || targetIndex === spreadIndex) return;
      if (targetIndex < -1 || targetIndex >= CHAPTERS.length) return;

      const direction = targetIndex > spreadIndex ? 'forward' : 'backward';
      setIsTurning(true);

      turnCleanupRef.current?.();
      turnCleanupRef.current = runJournalPageTurn({
        scopeElement: overlayRef.current,
        spreadElement: spreadRef.current,
        flipLeafElement: flipLeafRef.current,
        direction,
        onSwapContent: () => {
          setSpreadIndex(targetIndex);
          if (spreadRef.current) {
            spreadRef.current.scrollTop = 0;
          }
        },
        onComplete: () => {
          setIsTurning(false);
        },
      });
    },
    [isTurning, spreadIndex]
  );

  // Keyboard navigation inside the open book
  useEffect(() => {
    if (!visible) return undefined;

    const handleKey = (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        navigateToSpread(Math.min(CHAPTERS.length - 1, spreadIndex + 1));
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        navigateToSpread(Math.max(-1, spreadIndex - 1));
      } else if (event.key === 'Escape') {
        event.preventDefault();
        onCloseBook?.();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [visible, spreadIndex, navigateToSpread, onCloseBook]);

  const activeChapter = spreadIndex >= 0 ? CHAPTERS[spreadIndex] : null;
  const hasPrevious = spreadIndex > -1;
  const hasNext = spreadIndex < CHAPTERS.length - 1;

  return (
    <div
      ref={overlayRef}
      className="journal-overlay"
      role="dialog"
      aria-modal="false"
      aria-label="Portfolio antique journal"
      aria-hidden={!visible}
    >
      <div className="journal-book-shell">
        {/* Top utility bar on the leather binding */}
        <div className="journal-top-bar">
          <span className="journal-location-badge">
            {activeChapter
              ? `Chapter ${activeChapter.number} of 0${CHAPTERS.length} · ${activeChapter.title}`
              : 'Book Index · Table of Contents'}
          </span>

          <button
            type="button"
            className="journal-close-btn"
            onClick={onCloseBook}
            aria-label="Close book and return to desk"
          >
            <span>Close Book</span>
          </button>
        </div>

        {/* Leather cover + stacked page edges + open ivory spread */}
        <div className="journal-leather-cover">
          <div className="journal-page-thickness-frame">
            <div ref={spreadRef} className="journal-spread">
              <div className="journal-spine-crease" aria-hidden="true" />
              <div
                ref={flipLeafRef}
                className="journal-flip-leaf"
                aria-hidden="true"
              />

              {spreadIndex === -1 ? (
                <>
                  <div className="journal-page journal-page-left">
                    <IndexLeftPage
                      onStartReading={() => navigateToSpread(0)}
                    />
                  </div>
                  <div className="journal-page journal-page-right">
                    <IndexRightPage onSelectChapter={navigateToSpread} />
                  </div>
                </>
              ) : (
                <ChapterSpreadContent chapter={activeChapter} />
              )}
            </div>
          </div>
        </div>

        {/* Bottom tactile navigation controls */}
        <nav
          className="journal-nav-bar"
          aria-label="Journal page navigation"
        >
          <button
            type="button"
            className="journal-nav-btn"
            onClick={() => navigateToSpread(spreadIndex - 1)}
            disabled={!hasPrevious || isTurning}
          >
            <span aria-hidden="true">←</span>
            <span>Previous</span>
          </button>

          <button
            type="button"
            className={`journal-nav-btn journal-nav-index-btn ${
              spreadIndex === -1 ? 'is-current' : ''
            }`}
            onClick={() => navigateToSpread(-1)}
            disabled={spreadIndex === -1 || isTurning}
          >
            <span>Return to Index</span>
          </button>

          <button
            type="button"
            className="journal-nav-btn"
            onClick={() => navigateToSpread(spreadIndex + 1)}
            disabled={!hasNext || isTurning}
          >
            <span>Next</span>
            <span aria-hidden="true">→</span>
          </button>
        </nav>
      </div>
    </div>
  );
}

export default OpenBookJournal;
