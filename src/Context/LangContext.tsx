import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { STORAGE_KEYS } from '@/constants/storage';
import { PARTYSIDE } from '@/constants/projects';
import sixSeniorsLogo from '@/assets/6seniors-logo.jpg';
import centerInstrumentLogo from '@/assets/center-instrument-logo.svg';
import manipulaLogo from '@/assets/manipula-logo.png';
import partySideLogo from '@/assets/partyside-logo.svg';
import txixLogo from '@/assets/txix-logo.png';

type Lang = 'en' | 'ru';

interface Stat {
    number: string;
    label: string;
    profileLabel?: string;
}

interface SkillGroup {
    icon: ReactNode;
    title: string;
    tags: string[];
}

export interface WorkItem {
    role: string;
    company: string;
    projectSlug?: ProjectItem['slug'];
    logo?: string;
    period: string;
    current: boolean;
    bullets: string[];
}

export interface ProjectItem {
    slug: 'partyside' | 'manipula' | 'center-instrument' | '6seniors';
    shortTitle?: string;
    summary: string;
    contribution: string;
    outcomes?: string[];
    icon?: ReactNode;
    title: string;
    role: string;
    period: string;
    desc: string;
    tags: string[];
    link?: string;
}

interface TalkItem {
    title: string;
    href: string;
    videoId: string;
    role: string;
    period?: string;
    desc: string;
    tags: string[];
}

interface PriceItem {
    name: string;
    value: string;
}

interface ContactItem {
    quick?: boolean;
    icon: ReactNode;
    label: string;
    value: string;
    href: string;
}

/* ── SVG Icons ── */
const svgProps = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const ICONS = {
    zap: (
        <svg {...svgProps}>
            <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
    ),
    palette: (
        <svg {...svgProps}>
            <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
            <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
            <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
            <circle cx="6.5" cy="12" r=".5" fill="currentColor" />
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
    ),
    server: (
        <svg {...svgProps}>
            <rect x="2" y="2" width="20" height="8" rx="2" />
            <rect x="2" y="14" width="20" height="8" rx="2" />
            <circle cx="6" cy="6" r="1" fill="currentColor" stroke="none" />
            <circle cx="6" cy="18" r="1" fill="currentColor" stroke="none" />
        </svg>
    ),
    database: (
        <svg {...svgProps}>
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
            <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
        </svg>
    ),
    rocket: (
        <svg {...svgProps}>
            <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
            <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
            <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
            <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
        </svg>
    ),
    wrench: (
        <svg {...svgProps}>
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
    ),
    dice: (
        <svg {...svgProps}>
            <rect x="2" y="2" width="20" height="20" rx="3" />
            <circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none" />
            <circle cx="16" cy="8" r="1.5" fill="currentColor" stroke="none" />
            <circle cx="8" cy="16" r="1.5" fill="currentColor" stroke="none" />
            <circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none" />
            <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
        </svg>
    ),
    mail: (
        <svg {...svgProps}>
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
    ),
    send: (
        <svg {...svgProps}>
            <path d="m22 2-7 20-4-9-9-4z" />
            <path d="m22 2-11 11" />
        </svg>
    ),
    megaphone: (
        <svg {...svgProps}>
            <path d="m3 11 18-5v12L3 13v-2z" />
            <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
        </svg>
    ),
    briefcase: (
        <svg {...svgProps}>
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M16 7V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v3" />
        </svg>
    ),
    gitBranch: (
        <svg {...svgProps}>
            <line x1="6" y1="3" x2="6" y2="15" />
            <circle cx="18" cy="6" r="3" />
            <circle cx="6" cy="18" r="3" />
            <path d="M18 9a9 9 0 0 1-9 9" />
        </svg>
    )
};

export interface Translations {
    nav: {
        home: string;
        about: string;
        skills: string;
        experience: string;
        talks: string;
        mentoring: string;
        contact: string;
    };
    hero: {
        role: string;
        resume: string;
        resumeUrl: string;
        name: string;
        firstName: string;
        lastName: string;
        desc: string;
        cta: string;
        viewExperience: string;
        scroll: string;
    };
    about: {
        label: string;
        title: string;
        p1: ReactNode;
        p2: ReactNode;
        p3: ReactNode;
        speakingAndMentoring: ReactNode;
        stats: Stat[];
    };
    skills: {
        label: string;
        title: string;
        core: string;
        aiTitle: string;
        aiUsage: string;
        groups: SkillGroup[];
    };
    experience: {
        label: string;
        workTitle: string;
        viewProject: string;
        now: string;
        work: WorkItem[];
    };
    projectCards: {
        title: string;
        featured: string;
        all: string;
        contribution: string;
        items: ProjectItem[];
    };
    talksIntro: string;
    talks: TalkItem[];
    mentoring: {
        label: string;
        title: string;
        about: string;
        helpTitle: string;
        helpItems: string[];
        bookingStatus: string;
        priceTitle: string;
        prices: PriceItem[];
    };
    contact: {
        label: string;
        quick: string;
        title: string;
        items: ContactItem[];
    };
    footer: {
        copy: string;
    };
}

interface LangContextValue {
    lang: Lang;
    toggleLang: () => void;
    t: Translations;
}

const LangContext = createContext<LangContextValue | undefined>(undefined);
const PROFILE_ROLES = 'Forward Deployed Engineer · FullStack Developer · TeamLead';
const CENTER_INSTRUMENT_ROLE = 'Forward Deployed Engineer / TeamLead';
const CENTER_INSTRUMENT_PERFORMANCE = {
    en: 'Optimized homepage image and JavaScript loading. Across three mobile Lighthouse runs per version, median LCP fell from 2.96 to 2.13\u00a0s and the median performance score rose from 83 to 99 out of 100.',
    ru: 'Оптимизировал загрузку изображений и JavaScript на главной. В мобильном Lighthouse снизил LCP с 2,96 до 2,13\u00a0с и поднял оценку Performance с 83 до 99 баллов (медианы трёх запусков до и после).'
};
const IT_HOZYAEVA_TALK = { href: 'https://youtu.be/XQ9E-r7i0oE', videoId: 'XQ9E-r7i0oE' };
const JS_MENTORING_STREAM = { href: 'https://www.youtube.com/live/W2y0QlShyd0', videoId: 'W2y0QlShyd0' };
const SIX_SENIORS_CHANNEL = 'https://www.youtube.com/@6seniors';
const SIX_SENIORS_PERIOD = { en: 'Jun 2024 — Sep 2026', ru: 'Июн 2024 — Сен 2026' };

const skillGroups = (lang: Lang): SkillGroup[] => [
    { icon: ICONS.zap, title: lang === 'ru' ? 'Языки' : 'Languages', tags: ['TypeScript', 'JavaScript', 'Python', 'PHP', 'Go'] },
    { icon: ICONS.palette, title: lang === 'ru' ? 'Фронтенд' : 'Frontend', tags: ['React', 'Next.js', 'Vue.js', 'Redux / RTK', 'Zustand', 'SCSS', 'Ant Design', 'MUI'] },
    { icon: ICONS.server, title: lang === 'ru' ? 'Бэкенд' : 'Backend', tags: ['Node.js', 'NestJS', 'Express', 'Socket.IO', 'FastAPI', 'REST API', 'GraphQL'] },
    { icon: ICONS.database, title: lang === 'ru' ? 'Базы данных и ORM' : 'Databases & ORM', tags: ['PostgreSQL', 'Prisma', 'MySQL', 'SQLite', 'MongoDB'] },
    { icon: ICONS.rocket, title: 'DevOps', tags: ['Docker', 'GitLab CI/CD', 'Linux', 'VPS / VDS'] },
    { icon: ICONS.wrench, title: lang === 'ru' ? 'Инструменты' : 'Tools', tags: ['Git', 'ESLint', 'Prettier', 'Vite', 'Webpack', 'Figma'] }
];

const getContactItems = (telegramChannelLabel: string): ContactItem[] => [
    { quick: true, icon: ICONS.send, label: 'Telegram', value: '@ed_chervonenko', href: 'https://t.me/ed_chervonenko' },
    { quick: true, icon: ICONS.megaphone, label: telegramChannelLabel, value: '@edcore_blog', href: 'https://t.me/edcore_blog' },
    { icon: null, label: 'Twitch', value: 'EdCore_Ra1n', href: 'https://www.twitch.tv/EdCore_Ra1n' },
    { icon: null, label: 'Instagram', value: '@ed_chervonenko', href: 'https://www.instagram.com/ed_chervonenko/' },
    { quick: true, icon: ICONS.gitBranch, label: 'GitHub', value: 'github.com/ed-chervonenko', href: 'https://github.com/ed-chervonenko' },
    { icon: ICONS.mail, label: 'Email', value: 'ed.chervonenko@gmail.com', href: 'mailto:ed.chervonenko@gmail.com' }
];

const translations: Record<Lang, Translations> = {
    en: {
        nav: {
            home: 'Profile',
            about: 'About',
            skills: 'Tech Stack',
            experience: 'Career',
            talks: 'Talks',
            mentoring: 'Mentoring',
            contact: 'Contact'
        },
        hero: {
            role: PROFILE_ROLES,
            resume: 'Resume',
            resumeUrl: 'https://drive.google.com/file/d/1qW_MFsPYNjxSDncUZIkTCwtmT1qVXhN2/view',
            name: 'Eduard Chervonenko',
            firstName: 'Eduard',
            lastName: 'Chervonenko',
            desc: 'I work directly with clients, build web applications and lead engineering teams.',
            cta: 'Contact me',
            viewExperience: 'Experience',
            scroll: 'scroll'
        },
        about: {
            label: 'About me',
            title: 'Who I am',
            p1: (
                <>
                    As a <strong>Forward Deployed Engineer</strong>, I work directly with the people who use the software. We identify the tasks that take up their time, then I design and build tools
                    to make those tasks easier.
                </>
            ),
            p2: (
                <>
                    As a <strong>FullStack Developer</strong>, I build interfaces, APIs and databases. As a <strong>TeamLead</strong>, I help the team plan releases, review code and make architectural
                    decisions.
                </>
            ),
            p3: (
                <>
                    I started coding at 14 and have spent over four years building web applications with TypeScript, React, Next.js and Node.js. In 2024, I earned a bachelor’s degree in Fundamental
                    Computer Science and Information Technology <strong>with honors</strong>.
                </>
            ),
            speakingAndMentoring: (
                <>
                    I’ve mentored new developers. I give technical talks and share what I learn on my{' '}
                    <a href="https://t.me/s/edcore_blog" target="_blank" rel="noopener noreferrer">
                        Telegram channel
                    </a>
                    .
                </>
            ),
            stats: [
                { number: '4+', label: 'Years of experience', profileLabel: 'years' },
                { number: '10+', label: 'Projects shipped', profileLabel: 'projects' },
                { number: '2', label: 'Teams led' },
                { number: '15+', label: 'People mentored', profileLabel: 'mentees' }
            ]
        },
        skills: {
            label: 'Tech Stack',
            title: 'Skills & Technologies',
            core: 'Core stack',
            aiTitle: 'AI tools',
            aiUsage: 'I code with Codex, OpenCode and local LLMs like Qwen.',
            groups: skillGroups('en')
        },
        experience: {
            label: 'Career',
            workTitle: 'Work Experience',
            viewProject: 'View project',
            now: 'now',
            work: [
                {
                    role: CENTER_INSTRUMENT_ROLE,
                    projectSlug: 'center-instrument',
                    company: 'Center-Instrument · Part-time',
                    logo: centerInstrumentLogo,
                    period: 'Feb 2026 — Present',
                    current: true,
                    bullets: [
                        'I lead the engineering and content teams and agree on product priorities with the client.',
                        'I own the architecture, development, integrations (Alfa-Bank, Yandex Delivery, DaData and others), rollout and support of an online industrial tool store.',
                        'I define how we use AI coding agents. I translate the project architecture into rules for code organization and interactions between modules.',
                        'I built a bot that standardizes supplier price lists and combines them into a single Excel file so content managers can manage products.',
                        'I optimized image and JavaScript loading on the homepage. In mobile Lighthouse tests, LCP fell from 2.96 to 2.13\u00a0s and the performance score rose from 83 to 99. I also improved search visibility through technical SEO.'
                    ]
                },
                {
                    role: 'Frontend Developer',
                    company: 'TXIX',
                    logo: txixLogo,
                    period: 'Feb 2024 — Present',
                    current: true,
                    bullets: [
                        'I work on an internal AI agent, leading the frontend effort and adapting the agent to the company’s architectural standards. I also develop plugins for OpenCode.',
                        'I brought email, SMS, push notifications and messaging campaigns into one interface. I implemented A/B testing, analytics and CSV exports.',
                        'I built the interface for a platform that automates internal workflows and helps employees collaborate. I implemented role-based access to sections and individual actions.',
                        'I refactored legacy frontend projects, rewriting them in React and TypeScript and bringing the code in line with the team’s standards.',
                        'I build internal tools for task management and knowledge sharing tailored to the company’s workflows. I also contribute to our in-house UI kit.'
                    ]
                },
                {
                    role: 'FullStack Developer',
                    company: 'SG-Group',
                    period: 'Jan 2021 — Jul 2021',
                    current: false,
                    bullets: [
                        'I built websites and admin panels from scratch for medium and large regional businesses, including pharmacy chains and retailers.',
                        'I integrated third-party services via APIs, including Yandex Maps and email notification services.',
                        'I introduced Git and Scrum to the team. I onboarded new hires, walked them through the codebase and helped them with their first tasks.'
                    ]
                }
            ]
        },
        projectCards: {
            title: 'Projects',
            featured: 'Featured projects',
            all: 'All projects',
            contribution: 'My contribution',
            items: [
                {
                    slug: 'partyside',
                    summary: 'Browser games',
                    contribution: 'I build the frontend and backend for real-time games. Players create a room and share a code so friends can join from their browsers.',
                    icon: <img src={partySideLogo} alt="" width="40" height="40" />,
                    title: PARTYSIDE.title,
                    role: 'FullStack Developer',
                    period: 'Feb 2026 — Present',
                    desc: PARTYSIDE.description.en,
                    tags: ['React', 'TypeScript', 'Node.js', 'Express', 'Socket.IO', 'Three.js'],
                    link: PARTYSIDE.url
                },
                {
                    slug: '6seniors',
                    shortTitle: '6Seniors',
                    summary: 'JavaScript mentoring',
                    contribution: 'I taught JavaScript, React and NestJS in live sessions. I built an attendance dashboard for mentors and worked on the platform’s backend.',
                    icon: <img src={sixSeniorsLogo} alt="" width="40" height="40" />,
                    title: '6Seniors · JS Mentoring from Scratch',
                    role: 'Mentor / FullStack Developer',
                    period: SIX_SENIORS_PERIOD.en,
                    desc: 'At 6Seniors, I helped beginners build an application with a React frontend and a NestJS API.',
                    tags: ['React', 'NestJS', 'TypeScript', 'Live Coding', 'Mentoring'],
                    link: SIX_SENIORS_CHANNEL
                },
                {
                    slug: 'manipula',
                    summary: 'Bot MVP in one week',
                    contribution: 'I led the team through the first release. Clients can book appointments in Telegram, and salon staff can manage the schedule in the admin panel.',
                    icon: <img src={manipulaLogo} alt="" width="40" height="40" />,
                    title: 'ManipulA',
                    role: 'TeamLead',
                    period: 'Dec 2025 — Present',
                    desc: 'Telegram bot for a massage salon with booking, scheduling and admin panel. MVP launched in one week with a full team workflow.',
                    tags: ['NestJS', 'React', 'PostgreSQL', 'Docker', 'Telegram Bot API']
                },
                {
                    slug: 'center-instrument',
                    summary: 'Online tool store',
                    contribution: 'I set priorities with the client and lead the engineering and catalog teams. I designed the store architecture and built the catalog, cart and checkout.',
                    outcomes: [
                        'I built an XLSX import tool for the catalog team. Editors can check supplier price lists for errors before saving and update prices and stock by SKU without overwriting product descriptions.',
                        CENTER_INSTRUMENT_PERFORMANCE.en
                    ],
                    icon: <img src={centerInstrumentLogo} alt="" width="40" height="40" />,
                    title: 'Center-Instrument',
                    role: CENTER_INSTRUMENT_ROLE,
                    period: 'Feb 2026 — Present',
                    desc: 'Online industrial tool store for individual and business customers.',
                    tags: ['Next.js', 'TypeScript', 'Node.js', 'Prisma', 'PostgreSQL']
                }
            ]
        },
        talksIntro: 'Here are recordings of a few of my talks and live mentoring sessions.',
        talks: [
            {
                ...IT_HOZYAEVA_TALK,
                title: 'Stop Wasting Tokens! How to Stay Within AI Agent Limits · IT-ХОЗЯЕВА',
                role: 'Speaker',
                desc: 'Gave a talk representing the IT-ХОЗЯЕВА developer community. Watch the recording on YouTube.',
                tags: ['Community', 'Public Speaking', 'YouTube']
            },
            {
                ...JS_MENTORING_STREAM,
                title: 'JS Mentoring — Map, Set, Big O and React · 6Seniors',
                role: 'Mentor',
                period: SIX_SENIORS_PERIOD.en,
                desc: 'A live coding session on JavaScript’s Map and Set, Big O notation and React.',
                tags: ['React', 'NestJS', 'TypeScript', 'Live Coding', 'Mentoring']
            }
        ],
        mentoring: {
            label: 'Mentoring',
            title: 'Mentoring is on hold',
            about: 'I started mentoring in 2024 and helped 15+ beginners learn frontend and backend development. Several of my mentees went on to find jobs.',
            helpTitle: 'What we covered',
            helpItems: [
                'Frontend fundamentals with JavaScript, TypeScript, React and Next.js',
                'Backend development with Node.js and NestJS, plus APIs, authentication and PostgreSQL',
                'Stack selection, architecture and deployment through practice examples',
                'Learning plans, practical exercises and code reviews',
                'Interview preparation, resume feedback and recruiter introductions when possible'
            ],
            bookingStatus: 'Bookings closed',
            priceTitle: 'Previous rates',
            prices: [
                { name: 'Quick basic questions', value: 'Free' },
                { name: 'Intro call', value: 'Free' },
                { name: 'Group mentoring', value: '750 ₽/hr' },
                { name: '1-on-1 sessions', value: '1500 ₽/hr' }
            ]
        },
        contact: {
            label: 'Contact',
            quick: 'Quick access',
            title: "Let's work together",
            items: getContactItems('Telegram Channel')
        },
        footer: {
            copy: 'Eduard Chervonenko'
        }
    },
    ru: {
        nav: {
            home: 'Профиль',
            about: 'Обо мне',
            skills: 'Стек',
            experience: 'Карьера',
            talks: 'Доклады',
            mentoring: 'Менторинг',
            contact: 'Контакты'
        },
        hero: {
            role: PROFILE_ROLES,
            resume: 'Резюме',
            resumeUrl: 'https://drive.google.com/file/d/1wf1PcSoQLBshtMsQK5GeMraKgAQyKUT7/view',
            name: 'Эдуард Червоненко',
            firstName: 'Эдуард',
            lastName: 'Червоненко',
            desc: 'Работаю напрямую с заказчиками, создаю веб-приложения и руковожу командами.',
            cta: 'Связаться',
            viewExperience: 'Опыт работы',
            scroll: 'листай'
        },
        about: {
            label: 'Обо мне',
            title: 'Кто я',
            p1: (
                <>
                    Как <strong>Forward Deployed Engineer</strong> вместе с сотрудниками заказчика разбираю, какие задачи отнимают у них больше всего времени. Затем проектирую и внедряю инструменты,
                    которые упрощают эту работу.
                </>
            ),
            p2: (
                <>
                    Как <strong>FullStack Developer</strong> создаю интерфейсы, пишу API и проектирую базы данных. В роли <strong>TeamLead</strong> помогаю команде планировать релизы, провожу ревью
                    кода и отвечаю за архитектуру.
                </>
            ),
            p3: (
                <>
                    Начал программировать в 14 лет. Больше четырёх лет создаю веб-приложения на TypeScript, React, Next.js и Node.js. В 2024 году <strong>с отличием</strong> окончил бакалавриат по
                    направлению «Фундаментальная информатика и информационные технологии».
                </>
            ),
            speakingAndMentoring: (
                <>
                    Помогал новичкам освоить веб-разработку. Выступаю с техническими докладами и веду{' '}
                    <a href="https://t.me/s/edcore_blog" target="_blank" rel="noopener noreferrer">
                        Telegram-канал
                    </a>
                    .
                </>
            ),
            stats: [
                { number: '4+', label: 'Лет опыта', profileLabel: 'года опыта' },
                { number: '10+', label: 'Проектов', profileLabel: 'проектов' },
                { number: '2', label: 'Команды, которыми руководил' },
                { number: '15+', label: 'Людей, которых менторил', profileLabel: 'учеников' }
            ]
        },
        skills: {
            label: 'Стек',
            title: 'Навыки и технологии',
            core: 'Основной стек',
            aiTitle: 'ИИ-инструменты',
            aiUsage: 'Пишу код с Codex, OpenCode и локальными LLM, включая Qwen.',
            groups: skillGroups('ru')
        },
        experience: {
            label: 'Карьера',
            workTitle: 'Опыт работы',
            viewProject: 'Подробнее о проекте',
            now: 'сейчас',
            work: [
                {
                    role: CENTER_INSTRUMENT_ROLE,
                    projectSlug: 'center-instrument',
                    company: 'Центр-Инструмент · Частичная занятость',
                    logo: centerInstrumentLogo,
                    period: 'Фев 2026 — настоящее время',
                    current: true,
                    bullets: [
                        'Руковожу командами разработки и контента. Согласую с заказчиком приоритеты развития интернет-магазина.',
                        'Отвечаю за архитектуру, разработку, внедрение (Альфа-Банк, Яндекс Доставка, DaData и т. д.) и поддержку интернет-магазина промышленного инструмента.',
                        'Выстраиваю процесс разработки с ИИ-агентами. На основе архитектуры проекта формулирую для них правила организации кода и взаимодействия модулей.',
                        'Разработал для контент-менеджеров бота, который приводит прайс-листы поставщиков к единому формату и объединяет их в один Excel-файл для управления товарами.',
                        'Оптимизировал загрузку изображений и JavaScript на главной странице. В мобильном Lighthouse снизил LCP с 2,96 до 2,13\u00a0с и повысил оценку Performance с 83 до 99 баллов. Улучшил видимость сайта в поисковой выдаче за счёт технического SEO.'
                    ]
                },
                {
                    role: 'Frontend Developer',
                    company: 'TXIX',
                    logo: txixLogo,
                    period: 'Фев 2024 — настоящее время',
                    current: true,
                    bullets: [
                        'Участвую в разработке внутреннего ИИ-агента. Отвечаю за фронтенд-направление и адаптирую поведение агента под архитектурные стандарты компании. Также разрабатываю плагины для OpenCode.',
                        'Объединил управление рассылками по email, SMS, push и мессенджерам в одном интерфейсе. Реализовал A/B-тестирование, аналитику и экспорт данных в CSV.',
                        'Разработал интерфейс платформы для автоматизации внутренних бизнес-процессов и совместной работы сотрудников. Реализовал ролевую модель доступа к разделам и действиям пользователей.',
                        'Провёл масштабный рефакторинг унаследованных фронтенд-проектов. Переписал их на современном стеке React и TypeScript и привёл код к единым стандартам команды.',
                        'Разрабатываю внутренние инструменты для управления задачами и ведения базы знаний с учётом процессов компании. Участвую в создании собственного UI-кита компании.'
                    ]
                },
                {
                    role: 'FullStack Developer',
                    company: 'SG-Group',
                    period: 'Янв 2021 — Июл 2021',
                    current: false,
                    bullets: [
                        'С нуля разрабатывал сайты и админ-панели для среднего и крупного регионального бизнеса, включая аптечные сети и магазины.',
                        'Интегрировал внешние сервисы через API, в том числе Яндекс Карты и сервисы email-уведомлений.',
                        'Внедрил в команде Git и Scrum. Занимался онбордингом новых сотрудников, знакомил их с кодовой базой и помогал с первыми задачами.'
                    ]
                }
            ]
        },
        projectCards: {
            title: 'Проекты',
            featured: 'Избранные проекты',
            all: 'Все проекты',
            contribution: 'Мой вклад',
            items: [
                {
                    slug: 'partyside',
                    summary: 'Игры в браузере',
                    contribution: 'Разрабатываю клиент и сервер для игр в реальном времени. Игрок создаёт комнату и делится кодом с друзьями, чтобы они могли подключиться в браузере.',
                    icon: <img src={partySideLogo} alt="" width="40" height="40" />,
                    title: PARTYSIDE.title,
                    role: 'FullStack Developer',
                    period: 'Фев 2026 — н.в.',
                    desc: PARTYSIDE.description.ru,
                    tags: ['React', 'TypeScript', 'Node.js', 'Express', 'Socket.IO', 'Three.js'],
                    link: PARTYSIDE.url
                },
                {
                    slug: '6seniors',
                    shortTitle: '6Seniors',
                    summary: 'Менторинг по JavaScript',
                    contribution: 'Вёл прямые эфиры по JavaScript, React и NestJS. Создал для менторов панель учёта посещаемости и доработал бэкенд платформы.',
                    icon: <img src={sixSeniorsLogo} alt="" width="40" height="40" />,
                    title: '6Seniors · JS-менторинг с нуля',
                    role: 'Ментор / FullStack Developer',
                    period: SIX_SENIORS_PERIOD.ru,
                    desc: 'В 6Seniors помогал новичкам создать приложение с интерфейсом на React и API на NestJS.',
                    tags: ['React', 'NestJS', 'TypeScript', 'Live Coding', 'Менторинг'],
                    link: SIX_SENIORS_CHANNEL
                },
                {
                    slug: 'manipula',
                    summary: 'MVP бота за неделю',
                    contribution: 'Руководил командой при запуске первой версии. Клиенты записываются через Telegram, а сотрудники салона управляют расписанием в админ-панели.',
                    icon: <img src={manipulaLogo} alt="" width="40" height="40" />,
                    title: 'ManipulA',
                    role: 'TeamLead',
                    period: 'Дек 2025 — н.в.',
                    desc: 'Telegram-бот для массажного салона с бронированием, расписанием и админ-панелью. MVP запущен за неделю.',
                    tags: ['NestJS', 'React', 'PostgreSQL', 'Docker', 'Telegram Bot API']
                },
                {
                    slug: 'center-instrument',
                    summary: 'Интернет-магазин',
                    contribution:
                        'Вместе с заказчиком определяю приоритеты, руковожу командами разработки и контента. Спроектировал архитектуру магазина, разработал каталог, корзину и оформление заказов.',
                    outcomes: [
                        'Для редакторов каталога добавил импорт прайсов поставщиков из XLSX. Теперь редакторы видят ошибки до сохранения и могут обновить цены и остатки по артикулам, не затрагивая описания товаров.',
                        CENTER_INSTRUMENT_PERFORMANCE.ru
                    ],
                    icon: <img src={centerInstrumentLogo} alt="" width="40" height="40" />,
                    title: 'Центр-Инструмент',
                    role: CENTER_INSTRUMENT_ROLE,
                    period: 'Фев 2026 — н.в.',
                    desc: 'Интернет-магазин промышленного инструмента для частных клиентов и компаний.',
                    tags: ['Next.js', 'TypeScript', 'Node.js', 'Prisma', 'PostgreSQL']
                }
            ]
        },
        talksIntro: 'Здесь собраны записи некоторых моих выступлений и менторских эфиров.',
        talks: [
            {
                ...IT_HOZYAEVA_TALK,
                title: 'Хватит сливать токены! Базовая гигиена для экономии лимитов ИИ-агентов · IT-ХОЗЯЕВА',
                role: 'Спикер',
                desc: 'Выступил с докладом от сообщества IT-ХОЗЯЕВА. Запись выступления доступна на YouTube.',
                tags: ['Сообщество', 'Выступление', 'YouTube']
            },
            {
                ...JS_MENTORING_STREAM,
                title: 'JS-менторинг — Map, Set, Big O и React · 6Seniors',
                role: 'Ментор',
                period: SIX_SENIORS_PERIOD.ru,
                desc: 'На примерах кода разобрал Map и Set в JavaScript, оценку сложности алгоритмов и React.',
                tags: ['React', 'NestJS', 'TypeScript', 'Live Coding', 'Менторинг']
            }
        ],
        mentoring: {
            label: 'Менторинг',
            title: 'Менторинг на паузе',
            about: 'С 2024 года я помог 15+ ученикам освоить фронтенд и бэкенд. Несколько из них уже нашли работу.',
            helpTitle: 'Что мы разбирали',
            helpItems: [
                'Основы фронтенда на JavaScript и TypeScript, интерфейсы на React и Next.js',
                'Бэкенд на Node.js и NestJS, API, авторизация и базы данных на PostgreSQL',
                'Выбор стека, архитектура и деплой на учебных примерах',
                'План обучения, разбор задач и ревью кода',
                'Подготовка к собеседованиям, помощь с резюме и знакомство с рекрутерами по возможности'
            ],
            bookingStatus: 'Запись закрыта',
            priceTitle: 'Прежние цены',
            prices: [
                { name: 'Быстрые и базовые вопросы', value: 'Бесплатно' },
                { name: 'Ознакомительный созвон', value: 'Бесплатно' },
                { name: 'Групповой менторинг', value: '750 ₽/час' },
                { name: 'Встречи 1 на 1', value: '1500 ₽/час' }
            ]
        },
        contact: {
            label: 'Контакты',
            quick: 'Быстрый доступ',
            title: 'Давайте работать вместе',
            items: getContactItems('Telegram-канал')
        },
        footer: {
            copy: 'Эдуард Червоненко'
        }
    }
};

export function LangProvider({ children }: { children: ReactNode }) {
    const [lang, setLang] = useState<Lang>(() => {
        const saved = localStorage.getItem(STORAGE_KEYS.LANG);
        return saved === 'en' ? 'en' : 'ru';
    });

    const toggleLang = useCallback(() => {
        setLang((prev) => {
            const next = prev === 'en' ? 'ru' : 'en';
            localStorage.setItem(STORAGE_KEYS.LANG, next);
            return next;
        });
    }, []);

    const t = translations[lang];

    return <LangContext.Provider value={{ lang, toggleLang, t }}>{children}</LangContext.Provider>;
}

export function useLang() {
    const ctx = useContext(LangContext);
    if (!ctx) throw new Error('useLang must be used within LangProvider');
    return ctx;
}
