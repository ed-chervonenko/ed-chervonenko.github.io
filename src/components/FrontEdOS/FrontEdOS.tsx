import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLang, type ProjectItem, type Translations } from '@/Context/LangContext';
import { useTheme } from '@/Context/ThemeContext';
import TechnologyIcon from '@/components/TechnologyIcon/TechnologyIcon';
import RoleTag from '@/components/RoleTag';
import ParticleCanvas from '@/components/Background/ParticleCanvas';
import { PARTYSIDE } from '@/constants/projects';
import portrait from '@/assets/me.jpg';
import partyPreview from '@/assets/partyside-preview.jpg';
import centerInstrumentPreview from '@/assets/center-instrument-preview.jpg';
import './FrontEdOS.css';

const CORE_STACK = new Set(['TypeScript', 'React', 'Next.js', 'Node.js', 'NestJS', 'PostgreSQL', 'Prisma']);
const FEATURED_PREVIEWS: Partial<Record<ProjectItem['slug'], string>> = {
    partyside: partyPreview,
    'center-instrument': centerInstrumentPreview
};
const FILES = {
    home: 'portfolio',
    about: 'about',
    skills: 'tech-stack',
    experience: 'career',
    talks: 'talks',
    mentoring: 'mentoring',
    contact: 'contact'
};
type Section = keyof typeof FILES;
const DOCK = Object.keys(FILES) as Section[];

function readRoute(): { section: Section; anchor?: 'projects'; slug?: string } {
    const hash = window.location.hash.slice(1);
    const [page, slug] = hash.split('/');
    if (page === 'projects') return { section: 'experience', anchor: 'projects', slug };
    const section: Section = Object.prototype.hasOwnProperty.call(FILES, page) ? (page as Section) : 'home';
    return { section };
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {diagonal ? <path d="M6 18 18 6M6 6h12v12" /> : <path d="M5 12h14m-6-6 6 6-6 6" />}
        </svg>
    );
}

function Folder({ section }: { section: Section }) {
    const icons: Record<Section, ReactNode> = {
        home: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
            </>
        ),
        about: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5m0-9h.01" />
            </>
        ),
        skills: (
            <>
                <path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16" />
            </>
        ),
        experience: (
            <>
                <rect x="3" y="7" width="18" height="14" rx="2" />
                <path d="M8 7V4h8v3M3 12l9 3 9-3m-9 1v4" />
            </>
        ),
        talks: (
            <>
                <rect x="9" y="2" width="6" height="12" rx="3" />
                <path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-4 0h8" />
            </>
        ),
        mentoring: (
            <>
                <path d="m2 8 10-5 10 5-10 5-10-5zm4 3v6c4 3 8 3 12 0v-6m4-3v9" />
            </>
        ),
        contact: (
            <>
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m2 7 10 7L22 7" />
            </>
        )
    };
    return (
        <span className="os-folder" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {icons[section]}
            </svg>
        </span>
    );
}

function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
            {children}
        </a>
    );
}

function ContactIcon({ href }: { href: string }) {
    const gradientId = useId();
    const kind = href.startsWith('mailto:')
        ? 'email'
        : href.includes('t.me/')
          ? 'telegram'
          : href.includes('github.com/')
            ? 'github'
            : href.includes('twitch.tv/')
              ? 'twitch'
              : href.includes('instagram.com/')
                ? 'instagram'
                : 'resume';
    const paths: Record<string, ReactNode> = {
        telegram: (
            <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
        ),
        github: (
            <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
        ),
        twitch: (
            <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
        ),
        instagram: (
            <>
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.75" fill={`url(#${gradientId})`} stroke="none" />
            </>
        ),
        email: (
            <>
                <path fill="#4285f4" d="M17.455 192h40.727V93.09L0 49.455v125.09C0 184.205 7.812 192 17.455 192Z" />
                <path fill="#34a853" d="M197.818 192h40.727C248.188 192 256 184.205 256 174.545V49.455l-58.182 43.636Z" />
                <path fill="#fbbc04" d="M197.818 17.455V93.09L256 49.455V26.182c0-21.574-24.63-33.892-41.891-20.946Z" />
                <path fill="#ea4335" d="M58.182 93.09V17.455L128 69.818l69.818-52.363V93.09L128 145.455Z" />
                <path fill="#c5221f" d="M0 26.182v23.273L58.182 93.09V17.455L41.891 5.236C24.611-7.71 0 4.608 0 26.182Z" />
            </>
        ),
        resume: (
            <>
                <path fill="#0066da" d="M0 16h8l-4 7Z" />
                <path fill="#00ac47" d="m8 2 4 7-4 7H0Z" />
                <path fill="#00832d" d="M8 2h8l-4 7Z" />
                <path fill="#2684fc" d="M8 16h8l4 7H4Z" />
                <path fill="#ea4335" d="M16 16h8l-4 7Z" />
                <path fill="#ffba00" d="m16 2 8 14h-8l-4-7Z" />
            </>
        )
    };
    const outline = kind === 'instagram';
    return (
        <span className="os-contact-icon" data-contact-kind={kind} aria-hidden="true">
            <svg
                width="22"
                height="22"
                viewBox={kind === 'email' ? '0 0 256 193' : '0 0 24 24'}
                fill={outline ? 'none' : 'currentColor'}
                stroke={outline ? `url(#${gradientId})` : undefined}
                strokeWidth={outline ? 1.8 : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                {kind === 'instagram' && (
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="1" x2="1" y2="0">
                            <stop stopColor="#feda75" />
                            <stop offset="0.25" stopColor="#fa7e1e" />
                            <stop offset="0.5" stopColor="#d62976" />
                            <stop offset="0.75" stopColor="#962fbf" />
                            <stop offset="1" stopColor="#4f5bd5" />
                        </linearGradient>
                    </defs>
                )}
                {paths[kind]}
            </svg>
        </span>
    );
}

function Tags({ items, coreLabel }: { items: string[]; coreLabel?: string }) {
    return (
        <div className={`os-tags${coreLabel ? ' os-tags--logos' : ''}`}>
            {items.map((tag) => (
                <span key={tag} className={coreLabel && CORE_STACK.has(tag) ? 'os-core-tag' : undefined}>
                    {coreLabel && CORE_STACK.has(tag) && <span className="os-sr-only">{coreLabel} </span>}
                    {coreLabel && <TechnologyIcon name={tag} />}
                    {tag}
                </span>
            ))}
        </div>
    );
}

function Stats({ t }: { t: Translations }) {
    return (
        <div className="os-stats">
            {t.about.stats.map((stat) => (
                <div key={stat.label}>
                    <strong>{stat.number}</strong>
                    <span>{stat.label}</span>
                </div>
            ))}
        </div>
    );
}

function PageHeading({ label, title }: { label?: string; title: string }) {
    return (
        <div className="os-page-heading">
            {label && <span className="os-eyebrow">{label}</span>}
            <h1 id="os-page-title">{title}</h1>
        </div>
    );
}

function ProjectCover({ project, preview }: { project: ProjectItem; preview?: string }) {
    return (
        <span className={`os-cover os-cover--${project.slug}`} aria-hidden="true">
            {preview ? <img className="os-preview" src={preview} alt="" width="1280" height="800" /> : project.icon}
        </span>
    );
}

function HomePage() {
    const { t } = useLang();
    const featured = t.projectCards.items.filter(({ slug }) => FEATURED_PREVIEWS[slug]);
    return (
        <div className="os-home">
            <div className="os-profile">
                <div className="os-identity">
                    <a className="os-portrait" href="#about" aria-label={t.nav.about}>
                        <img src={portrait} width="320" height="320" alt={t.hero.name} />
                        <span>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="m7 8-5 4 5 4m10-8 5 4-5 4M14.5 4l-5 16" />
                            </svg>
                        </span>
                    </a>
                    <div className="os-intro">
                        <p className="os-profile-role">
                            <RoleTag />
                        </p>
                        <h1 id="os-page-title">
                            {t.hero.firstName} <span>{t.hero.lastName}</span>
                        </h1>
                    </div>
                </div>
                <div className="os-profile-stats">
                    {t.about.stats.map(
                        (stat) =>
                            stat.profileLabel && (
                                <span key={stat.label}>
                                    <strong>{stat.number}</strong> {stat.profileLabel}
                                </span>
                            )
                    )}
                </div>
                <Tags items={['React', 'TypeScript', 'Next.js', 'NestJS']} />
                <div className="os-actions">
                    <a className="os-button" href="#experience">
                        <Folder section="experience" />
                        {t.nav.experience}
                        <Arrow />
                    </a>
                    <a className="os-button" href="#talks">
                        <Folder section="talks" />
                        {t.nav.talks}
                        <Arrow />
                    </a>
                </div>
            </div>
            <aside className="os-quick-access" aria-labelledby="quick-title">
                <h2 id="quick-title">{t.contact.quick}</h2>
                <ContactLinks quick />
                <a className="os-button os-button--primary" href="#contact">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                        <path d="m3 10 18-7-7 18-4-7-7-4zm7 4L21 3" />
                    </svg>
                    {t.hero.cta}
                </a>
            </aside>
            <section className="os-featured" aria-labelledby="featured-title">
                <div className="os-subheading">
                    <h2 id="featured-title">{t.projectCards.featured}</h2>
                    <a className="os-text-link" href="#projects">
                        {t.projectCards.all}
                        <Arrow />
                    </a>
                </div>
                <div className="os-teasers">
                    {featured.map((project) => (
                        <a className="os-teaser" href={`#projects/${project.slug}`} key={project.slug}>
                            <ProjectCover project={project} preview={FEATURED_PREVIEWS[project.slug]} />
                            <span className="os-teaser-text">
                                <strong>{project.title}</strong>
                                <span>{project.summary}</span>
                            </span>
                            <Arrow diagonal />
                        </a>
                    ))}
                </div>
            </section>
        </div>
    );
}

function AboutPage() {
    const { t } = useLang();
    return (
        <>
            <PageHeading label={t.about.label} title={t.about.title} />
            <div className="os-about-layout">
                <div className="os-prose">
                    <p>{t.about.p1}</p>
                    <p>{t.about.p2}</p>
                    <p>{t.about.p3}</p>
                    <p>{t.about.speakingAndMentoring}</p>
                </div>
                <figure className="os-photo">
                    <img src={portrait} alt={t.hero.name} width="420" height="420" />
                    <figcaption>{t.hero.role}</figcaption>
                </figure>
            </div>
            <Stats t={t} />
        </>
    );
}

function SkillsPage() {
    const { t } = useLang();
    return (
        <>
            <div className="os-skills-heading">
                <PageHeading label={t.skills.label} title={t.skills.title} />
                <span className="os-core-key">{t.skills.core}</span>
            </div>
            <div className="os-skills-grid">
                {t.skills.groups.map((group, index) => (
                    <article className="os-skill" key={group.title}>
                        <div className="os-skill-heading">
                            <span className="os-skill-icon" aria-hidden="true">
                                {group.icon}
                            </span>
                            <h2>{group.title}</h2>
                            <span className="os-eyebrow">0{index + 1}</span>
                        </div>
                        <Tags items={group.tags} coreLabel={t.skills.core} />
                    </article>
                ))}
                <article className="os-skill os-ai-tools">
                    <span className="os-skill-icon" aria-hidden="true">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
                            <path d="M10 4c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9ZM19 2v6m-3-3h6m-2 12v4m-2-2h4" />
                        </svg>
                    </span>
                    <h2>{t.skills.aiTitle}</h2>
                    <p>{t.skills.aiUsage}</p>
                </article>
            </div>
        </>
    );
}

function CareerPage() {
    const { t } = useLang();
    const projects = t.projectCards.items.filter(({ slug }) => !t.experience.work.some((work) => work.projectSlug === slug));
    return (
        <div className="os-career">
            <PageHeading title={t.experience.label} />
            <div className="os-career-columns">
                <section aria-labelledby="work-title">
                    <h2 id="work-title">{t.experience.workTitle}</h2>
                    {t.experience.work.map((work) => (
                        <details className="os-work" key={work.company}>
                            <summary>
                                {work.logo ? (
                                    <img className="os-company-logo" src={work.logo} alt="" width="44" height="44" />
                                ) : (
                                    <span className="os-company-logo" aria-hidden="true">
                                        {work.company.slice(0, 2)}
                                    </span>
                                )}
                                <span className="os-work-meta">
                                    <span className={work.current ? 'os-current' : undefined}>{work.period}</span>
                                    <strong>{work.company}</strong>
                                    <span>{work.role}</span>
                                </span>
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </summary>
                            <ul className="os-list">
                                {work.bullets.map((bullet) => (
                                    <li key={bullet}>{bullet}</li>
                                ))}
                            </ul>
                            {work.projectSlug && (
                                <a className="os-text-link" href={`#projects/${work.projectSlug}`}>
                                    {t.experience.viewProject}
                                    <Arrow />
                                </a>
                            )}
                        </details>
                    ))}
                </section>
                <section id="projects" tabIndex={-1} aria-labelledby="projects-title">
                    <h2 id="projects-title">{t.projectCards.title}</h2>
                    <div className="os-projects-grid">
                        {projects.map((project) => (
                            <a className="os-project" key={project.slug} href={`#projects/${project.slug}`}>
                                <ProjectCover project={project} />
                                <div className="os-project-text">
                                    <h3>{project.shortTitle ?? project.title}</h3>
                                    <span>{project.summary}</span>
                                </div>
                                <Arrow />
                            </a>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}

function ProjectPage({ project }: { project: ProjectItem }) {
    const { t, lang } = useLang();
    const action = project.slug === '6seniors' ? 'YouTube' : lang === 'ru' ? 'Открыть проект' : 'Visit project';
    return (
        <>
            <a className="os-text-link os-back" href="#projects">
                <Arrow />
                {t.projectCards.all}
            </a>
            <div className="os-case">
                <div>
                    <PageHeading title={project.title} />
                    <span className="os-role">
                        {project.role} <span>· {project.period}</span>
                    </span>
                    <p>{project.desc}</p>
                    <h2>{t.projectCards.contribution}</h2>
                    <p>{project.contribution}</p>
                    {project.outcome && <p>{project.outcome}</p>}
                    <Tags items={project.tags} />
                    {project.link && (
                        <ExternalLink className="os-button os-button--primary" href={project.link}>
                            {action}
                            <Arrow diagonal />
                        </ExternalLink>
                    )}
                </div>
                <ProjectCover project={project} />
            </div>
        </>
    );
}

function TalksPage() {
    const { t, lang } = useLang();
    return (
        <div className="os-talks-page">
            <PageHeading title={t.nav.talks} />
            <p className="os-talks-intro">{t.talksIntro}</p>
            <div className="os-talks">
                {t.talks.map((talk, index) => (
                    <a
                        className="os-project"
                        key={talk.href}
                        href={talk.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${talk.title} — ${lang === 'ru' ? 'открыть в новой вкладке' : 'open in a new tab'}`}
                    >
                        <div className="os-video-preview">
                            <img src={`https://img.youtube.com/vi/${talk.videoId}/hqdefault.jpg`} alt="" width="480" height="360" loading="lazy" />
                            <span className="os-play" aria-hidden="true">
                                ▷
                            </span>
                        </div>
                        <div className="os-project-content">
                            <div className="os-project-meta">
                                <span className="os-eyebrow">0{index + 1} / VIDEO</span>
                                {talk.period && <span>{talk.period}</span>}
                            </div>
                            <div className="os-project-heading">
                                <h2>{talk.title}</h2>
                                <Arrow diagonal />
                            </div>
                            <span className="os-role">{talk.role}</span>
                            <p>{talk.desc}</p>
                            <Tags items={talk.tags} />
                        </div>
                    </a>
                ))}
            </div>
        </div>
    );
}

function MentoringPage() {
    const { t } = useLang();
    const m = t.mentoring;
    return (
        <>
            <PageHeading label={m.label} title={m.title} />
            <div className="os-mentoring-layout">
                <div>
                    <div className="os-prose os-mentor-intro">
                        <p>{m.about}</p>
                    </div>
                    <h2>{m.helpTitle}</h2>
                    <ul className="os-list">
                        {m.helpItems.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                    <p className="os-disclaimer">{m.disclaimer}</p>
                </div>
                <aside className="os-price-panel">
                    <span className="os-eyebrow">{m.label} / 1:1</span>
                    <h2>{m.priceTitle}</h2>
                    <dl className="os-prices">
                        {m.prices.map((price) => (
                            <div key={price.name}>
                                <dt>{price.name}</dt>
                                <dd>{price.value}</dd>
                            </div>
                        ))}
                    </dl>
                    <ExternalLink href="https://t.me/ed_chervonenko" className="os-button os-button--primary">
                        {m.cta}
                        <Arrow diagonal />
                    </ExternalLink>
                </aside>
            </div>
        </>
    );
}

function ContactLinks({ quick = false }: { quick?: boolean }) {
    const { t } = useLang();
    const items = quick ? t.contact.items.filter((item) => item.quick) : t.contact.items;
    const contacts = [...items, { label: t.hero.resume, value: 'PDF · Google Drive', href: t.hero.resumeUrl }];
    return (
        <div className="os-contacts">
            {contacts.map((contact) => (
                <ExternalLink href={contact.href} className={`os-contact-link${contact.href === t.hero.resumeUrl ? ' os-contact-link--resume' : ''}`} key={contact.label}>
                    <ContactIcon href={contact.href} />
                    <div>
                        <span>{contact.label}</span>
                        <strong>{quick ? contact.value.replace(/^github\.com\//, '') : contact.value}</strong>
                    </div>
                    <Arrow diagonal />
                </ExternalLink>
            ))}
        </div>
    );
}

function ContactPage() {
    const { t } = useLang();
    return (
        <>
            <PageHeading label={t.contact.label} title={t.contact.title} />
            <p className="os-contact-description">{t.contact.desc}</p>
            <ContactLinks />
        </>
    );
}

const PAGES: Record<Section, () => ReactNode> = {
    home: HomePage,
    about: AboutPage,
    skills: SkillsPage,
    experience: CareerPage,
    talks: TalksPage,
    mentoring: MentoringPage,
    contact: ContactPage
};

export default function FrontEdOS() {
    const { t, lang, toggleLang } = useLang();
    const { theme, toggleTheme } = useTheme();
    const [{ section, anchor, slug }, setRoute] = useState(readRoute);
    const contentRef = useRef<HTMLElement>(null);
    const navigated = useRef(false);
    const ru = lang === 'ru';
    const project = slug ? t.projectCards.items.find((item) => item.slug === slug) : undefined;
    const CurrentPage = PAGES[section];
    const pageTitle = project?.title ?? t.nav[section];
    const pageKey = project?.slug ?? section;
    const activeAnchor = project ? undefined : anchor;

    useEffect(() => {
        const onHashChange = () => {
            if (window.location.hash === '#os-document') return;
            navigated.current = true;
            setRoute(readRoute());
        };
        window.addEventListener('hashchange', onHashChange);
        return () => window.removeEventListener('hashchange', onHashChange);
    }, []);

    useLayoutEffect(() => {
        const target = activeAnchor ? document.getElementById(activeAnchor) : null;
        if (target) target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        else if (navigated.current) contentRef.current?.scrollTo({ top: 0, behavior: 'instant' });
        if (navigated.current) (target ?? contentRef.current)?.focus({ preventScroll: true });
    }, [pageKey, activeAnchor]);

    useEffect(() => {
        document.documentElement.lang = lang;
        document.title = `${t.hero.name} — ${section === 'home' ? t.hero.role : pageTitle}`;
        document.querySelector('meta[name="description"]')?.setAttribute('content', `${t.hero.name} — ${t.hero.role}. ${t.hero.desc}`);
    }, [lang, section, pageTitle, t.hero]);

    useEffect(() => {
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#070a12' : '#f0f4ff');
    }, [theme]);

    return (
        <div className="os-shell">
            <ParticleCanvas />
            <a
                className="os-skip-link"
                href="#os-document"
                onClick={(event) => {
                    event.preventDefault();
                    contentRef.current?.focus();
                }}
            >
                {ru ? 'Перейти к содержимому' : 'Skip to content'}
            </a>
            <div className="os-window">
                <header className="os-titlebar">
                    <div className="os-window-dots" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                    </div>
                    <div className="os-window-path" aria-hidden="true">
                        <span>eduard / </span>
                        <b>{project?.slug ?? FILES[section]}</b>
                    </div>
                    <a className="os-status" href="#contact">
                        <span />
                        {t.hero.badge}
                    </a>
                    <div className="os-controls">
                        <button type="button" onClick={toggleLang} aria-label={ru ? 'Switch to English' : 'Переключить на русский'}>
                            {ru ? 'EN' : 'RU'}
                        </button>
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={ru ? (theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему') : theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                        >
                            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                                <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.5" />
                                <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
                            </svg>
                        </button>
                    </div>
                </header>
                <nav className="os-dock" aria-label={ru ? 'Папки портфолио' : 'Portfolio folders'}>
                    {DOCK.map((item) => (
                        <a className="os-dock-item" href={`#${item}`} key={item} aria-current={section === item ? 'page' : undefined}>
                            <Folder section={item} />
                            <span>{t.nav[item]}</span>
                        </a>
                    ))}
                    <ExternalLink className="os-dock-item" href={PARTYSIDE.url}>
                        <img className="os-game-icon" src={PARTYSIDE.icon} alt="" width="44" height="44" />
                        <span>{PARTYSIDE.title}</span>
                    </ExternalLink>
                </nav>
                <main ref={contentRef} className="os-document-content" id="os-document" tabIndex={0} aria-labelledby="os-page-title">
                    <div className="os-page" key={pageKey}>
                        {project ? <ProjectPage project={project} /> : <CurrentPage />}
                    </div>
                </main>
            </div>
        </div>
    );
}
