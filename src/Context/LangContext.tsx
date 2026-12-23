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
    outcome?: string;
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
        badge: string;
        role: string;
        resume: string;
        name: string;
        firstName: string;
        lastName: string;
        mentorRole: string;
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
        groups: SkillGroup[];
    };
    experience: {
        label: string;
        workTitle: string;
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
        disclaimer: string;
        priceTitle: string;
        prices: PriceItem[];
        cta: string;
    };
    contact: {
        label: string;
        quick: string;
        title: string;
        desc: string;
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
const PRIMARY_ROLE = {
    en: 'Forward Deployed Engineer & Team Lead',
    ru: 'Forward Deployed Engineer и тимлид'
};
const IT_HOZYAEVA_TALK = { href: 'https://youtu.be/XQ9E-r7i0oE', videoId: 'XQ9E-r7i0oE' };
const JS_MENTORING_STREAM = { href: 'https://www.youtube.com/live/W2y0QlShyd0', videoId: 'W2y0QlShyd0' };
const SIX_SENIORS_CHANNEL = 'https://www.youtube.com/@6seniors';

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
            badge: 'Available for work',
            role: PRIMARY_ROLE.en,
            resume: 'Resume',
            name: 'Eduard Chervonenko',
            firstName: 'Eduard',
            lastName: 'Chervonenko',
            mentorRole: 'Mentor',
            desc: 'At Center-Instrument, I work directly with the client, lead the team and write code for the online store.',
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
                    At <a href="#projects/center-instrument">Center-Instrument</a>, I lead the engineering and catalog teams. I built a tool that lets editors check supplier spreadsheets for errors
                    and update prices and stock in bulk.
                </>
            ),
            p3: (
                <>
                    I started coding at 16 and have spent over four years building web applications with TypeScript, React, Next.js and Node.js. In 2024, I graduated from Belgorod State University
                    with <strong>honors</strong>.
                </>
            ),
            speakingAndMentoring: (
                <>
                    I mentor developers, give technical talks and share what I learn on my{' '}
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
            groups: [
                { icon: ICONS.zap, title: 'Languages', tags: ['JavaScript', 'TypeScript', 'Python', 'PHP', 'Go'] },
                { icon: ICONS.palette, title: 'Frontend', tags: ['React', 'Next.js', 'Vue.js', 'Redux / RTK', 'Zustand', 'SCSS', 'Ant Design', 'MUI'] },
                { icon: ICONS.server, title: 'Backend', tags: ['NestJS', 'FastAPI', 'Node.js', 'REST API', 'GraphQL'] },
                { icon: ICONS.database, title: 'Databases', tags: ['PostgreSQL', 'MySQL', 'SQLite', 'MongoDB'] },
                { icon: ICONS.rocket, title: 'DevOps', tags: ['Docker', 'GitLab CI/CD', 'Linux', 'VPS / VDS'] },
                { icon: ICONS.wrench, title: 'Tools', tags: ['Git', 'ESLint', 'Prettier', 'Vite', 'Webpack', 'Figma'] }
            ]
        },
        experience: {
            label: 'Career',
            workTitle: 'Work Experience',
            now: 'now',
            work: [
                {
                    role: PRIMARY_ROLE.en,
                    company: 'Center-Instrument · Part-time',
                    logo: centerInstrumentLogo,
                    period: 'Feb 2026 — Present',
                    current: true,
                    bullets: [
                        'Work directly with the client to set priorities. Lead the engineering and catalog teams, assign tasks and review code.',
                        'Designed the store architecture and built the catalog, cart and checkout for consumers and businesses using Next.js, TypeScript, Node.js, Prisma and PostgreSQL.',
                        'Built an admin panel where editors can validate XLSX files and update prices and stock by SKU without overwriting other product details.',
                        'Worked on integrations with Alfa-Bank, Yandex Delivery and DaData.',
                        'Reduced Largest Contentful Paint (LCP) and improved search rankings through technical SEO.'
                    ]
                },
                {
                    role: 'Frontend Developer',
                    company: 'TXIX',
                    logo: txixLogo,
                    period: 'Feb 2024 — Present',
                    current: true,
                    bullets: [
                        'Built interfaces for managing campaigns across email, SMS, push notifications and messaging apps.',
                        'Built the frontend for a service that digitized organizational workflows.',
                        'Modernized legacy frontends by migrating away from class components and reworking state management.',
                        'Contributed reusable components to the internal UI kit.'
                    ]
                },
                {
                    role: 'Fullstack Developer',
                    company: 'SG-Group',
                    period: 'Jan 2021 — Jul 2021',
                    current: false,
                    bullets: [
                        'Built fullstack sites and admin panels from scratch for medium-sized and large businesses in the region (pharmacies, retail stores, and others).',
                        'Integrated third-party services via APIs to meet client needs (Yandex Maps, email notification services, and others).',
                        'Introduced Git and Scrum to the team.',
                        'Mentored new developers and helped them get up to speed on projects.'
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
                    role: 'Fullstack Developer',
                    period: 'Feb 2026 — Present',
                    desc: PARTYSIDE.description.en,
                    tags: ['React', 'TypeScript', 'Node.js', 'Express', 'Socket.IO', 'Three.js'],
                    link: PARTYSIDE.url
                },
                {
                    slug: 'manipula',
                    summary: 'Bot MVP in one week',
                    contribution: 'I led the team through the first release. Clients can book appointments in Telegram, and salon staff can manage the schedule in the admin panel.',
                    icon: <img src={manipulaLogo} alt="" width="40" height="40" />,
                    title: 'ManipulA',
                    role: 'Team Lead',
                    period: 'Dec 2025 — Present',
                    desc: 'Telegram bot for a massage salon with booking, scheduling and admin panel. MVP launched in one week with a full team workflow.',
                    tags: ['NestJS', 'React', 'PostgreSQL', 'Docker', 'Telegram Bot API']
                },
                {
                    slug: 'center-instrument',
                    summary: 'Online tool store',
                    contribution: 'I set priorities with the client and lead the engineering and catalog teams. I designed the store architecture and built the catalog, cart and checkout.',
                    outcome:
                        'I built an XLSX import tool for the catalog team. Editors can check supplier price lists for errors before saving and update prices and stock by SKU without overwriting product descriptions.',
                    icon: <img src={centerInstrumentLogo} alt="" width="40" height="40" />,
                    title: 'Center-Instrument',
                    role: PRIMARY_ROLE.en,
                    period: 'Feb 2026 — Present',
                    desc: 'Online industrial tool store for individual and business customers.',
                    tags: ['Next.js', 'TypeScript', 'Node.js', 'Prisma', 'PostgreSQL']
                },
                {
                    slug: '6seniors',
                    shortTitle: '6Seniors',
                    summary: 'JavaScript mentoring',
                    contribution: 'I host live coding sessions and show how to build a fullstack application step by step, from JavaScript fundamentals to React and NestJS.',
                    icon: <img src={sixSeniorsLogo} alt="" width="40" height="40" />,
                    title: '6Seniors · JS Mentoring from Scratch',
                    role: 'Mentor',
                    period: 'Jun 2024 — Present',
                    desc: '6Seniors — mentoring entry-level developers from zero to junior/middle, building a real fullstack project step by step with best practices and live coding.',
                    tags: ['React', 'NestJS', 'TypeScript', 'Live Coding', 'Mentoring'],
                    link: SIX_SENIORS_CHANNEL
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
                period: 'Jun 2024 — Present',
                desc: '6Seniors — mentoring entry-level developers from zero to junior/middle, building a real fullstack project step by step with best practices and live coding.',
                tags: ['React', 'NestJS', 'TypeScript', 'Live Coding', 'Mentoring']
            }
        ],
        mentoring: {
            label: 'Mentoring',
            title: 'My Services',
            about: "I help beginners learn frontend and backend development. I've worked in web development since 2021 and mentored developers since 2024. Several of my mentees have found jobs.",
            helpTitle: 'What I help with',
            helpItems: [
                'Frontend fundamentals with JavaScript, TypeScript, React and Next.js',
                'Backend development with Node.js and NestJS, plus APIs, authentication and PostgreSQL',
                'Stack selection, architecture and deployment through practice examples',
                'Learning plans, practical exercises and code reviews',
                'Interview preparation, resume feedback and recruiter introductions when possible'
            ],
            disclaimer: "I do mentoring — helping you learn. I can't promise 100% employment like sketchy courses, especially now when the market is oversaturated with juniors.",
            priceTitle: 'Pricing',
            prices: [
                { name: 'Quick basic questions', value: 'Free' },
                { name: 'Intro call', value: 'Free' },
                { name: 'Group mentoring', value: '750 ₽/hr' },
                { name: '1-on-1 sessions', value: '1500 ₽/hr' }
            ],
            cta: 'Book a session'
        },
        contact: {
            label: 'Contact',
            quick: 'Quick access',
            title: "Let's work together",
            desc: 'Open to new opportunities, freelance projects, and interesting collaborations.',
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
            badge: 'Открыт к работе',
            role: PRIMARY_ROLE.ru,
            resume: 'Резюме',
            name: 'Эдуард Червоненко',
            firstName: 'Эдуард',
            lastName: 'Червоненко',
            mentorRole: 'Ментор',
            desc: 'В «Центр-Инструменте» работаю напрямую с заказчиком, руковожу командой и сам пишу код для интернет-магазина.',
            cta: 'Связаться',
            viewExperience: 'Опыт работы',
            scroll: 'листай'
        },
        about: {
            label: 'Обо мне',
            title: 'Кто я',
            p1: (
                <>
                    Я <strong>Forward Deployed Engineer</strong>. Вместе с сотрудниками заказчика разбираю, какие задачи отнимают у них больше всего времени. Затем проектирую и внедряю инструменты,
                    которые упрощают эту работу.
                </>
            ),
            p2: (
                <>
                    В <a href="#projects/center-instrument">«Центр-Инструменте»</a> руковожу разработчиками и контент-командой. Для редакторов каталога автоматизировал проверку прайсов поставщиков и
                    массовое обновление цен и остатков.
                </>
            ),
            p3: (
                <>
                    Начал программировать в 16 лет. Больше четырёх лет создаю веб-приложения на TypeScript, React, Next.js и Node.js. В 2024 году <strong>с отличием</strong> окончил Белгородский
                    государственный университет.
                </>
            ),
            speakingAndMentoring: (
                <>
                    Помогаю начинающим разработчикам, выступаю с техническими докладами и веду{' '}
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
            groups: [
                { icon: ICONS.zap, title: 'Языки', tags: ['JavaScript', 'TypeScript', 'Python', 'PHP', 'Go'] },
                { icon: ICONS.palette, title: 'Фронтенд', tags: ['React', 'Next.js', 'Vue.js', 'Redux / RTK', 'Zustand', 'SCSS', 'Ant Design', 'MUI'] },
                { icon: ICONS.server, title: 'Бэкенд', tags: ['NestJS', 'FastAPI', 'Node.js', 'REST API', 'GraphQL'] },
                { icon: ICONS.database, title: 'Базы данных', tags: ['PostgreSQL', 'MySQL', 'SQLite', 'MongoDB'] },
                { icon: ICONS.rocket, title: 'DevOps', tags: ['Docker', 'GitLab CI/CD', 'Linux', 'VPS / VDS'] },
                { icon: ICONS.wrench, title: 'Инструменты', tags: ['Git', 'ESLint', 'Prettier', 'Vite', 'Webpack', 'Figma'] }
            ]
        },
        experience: {
            label: 'Карьера',
            workTitle: 'Опыт работы',
            now: 'сейчас',
            work: [
                {
                    role: PRIMARY_ROLE.ru,
                    company: 'Центр-Инструмент · Частичная занятость',
                    logo: centerInstrumentLogo,
                    period: 'Фев 2026 — настоящее время',
                    current: true,
                    bullets: [
                        'Вместе с заказчиком определяю приоритеты. Руковожу разработчиками и контент-командой, распределяю задачи и провожу ревью кода.',
                        'Спроектировал магазин для частных клиентов и компаний. Разработал каталог, корзину и оформление заказов на Next.js, TypeScript и Node.js с Prisma и PostgreSQL.',
                        'Сделал админ-панель, где редакторы проверяют XLSX-файлы и обновляют цены и остатки по артикулам, сохраняя остальные данные товаров.',
                        'Работал над интеграциями с Альфа-Банком, Яндекс Доставкой и DaData.',
                        'Ускорил загрузку основного контента страниц (LCP) и улучшил позиции магазина в поиске за счёт технического SEO.'
                    ]
                },
                {
                    role: 'Frontend-разработчик',
                    company: 'TXIX',
                    logo: txixLogo,
                    period: 'Фев 2024 — настоящее время',
                    current: true,
                    bullets: [
                        'Разработал интерфейсы для управления рассылками по email, SMS, push и мессенджерам.',
                        'Разработал фронтенд сервиса для перевода рабочих процессов организаций в цифровой формат.',
                        'Обновил легаси-фронтенд, перевёл классовые компоненты на функциональные и переработал управление состоянием.',
                        'Разрабатывал переиспользуемые компоненты для внутреннего UI-кита.'
                    ]
                },
                {
                    role: 'Fullstack-разработчик',
                    company: 'SG-Group',
                    period: 'Янв 2021 — Июл 2021',
                    current: false,
                    bullets: [
                        'С нуля разрабатывал сайты и админ-панели для среднего и крупного бизнеса области (аптеки, магазины и др.).',
                        'Интегрировал сторонние сервисы через API под задачи клиентов (Яндекс Карты, сервисы email-уведомлений и др.).',
                        'Внедрил Git и Scrum в команде.',
                        'Менторил новых разработчиков и помогал им включаться в работу над проектами.'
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
                    role: 'Fullstack Developer',
                    period: 'Фев 2026 — н.в.',
                    desc: PARTYSIDE.description.ru,
                    tags: ['React', 'TypeScript', 'Node.js', 'Express', 'Socket.IO', 'Three.js'],
                    link: PARTYSIDE.url
                },
                {
                    slug: 'manipula',
                    summary: 'MVP бота за неделю',
                    contribution: 'Руководил командой при запуске первой версии. Клиенты записываются через Telegram, а сотрудники салона управляют расписанием в админ-панели.',
                    icon: <img src={manipulaLogo} alt="" width="40" height="40" />,
                    title: 'ManipulA',
                    role: 'Тимлид',
                    period: 'Дек 2025 — н.в.',
                    desc: 'Telegram-бот для массажного салона с бронированием, расписанием и админ-панелью. MVP запущен за неделю.',
                    tags: ['NestJS', 'React', 'PostgreSQL', 'Docker', 'Telegram Bot API']
                },
                {
                    slug: 'center-instrument',
                    summary: 'Интернет-магазин',
                    contribution:
                        'Вместе с заказчиком определяю приоритеты, руковожу разработчиками и контент-командой. Спроектировал архитектуру магазина, разработал каталог, корзину и оформление заказов.',
                    outcome:
                        'Для редакторов каталога добавил импорт прайсов поставщиков из XLSX. Теперь редакторы видят ошибки до сохранения и могут обновить цены и остатки по артикулам, не затрагивая описания товаров.',
                    icon: <img src={centerInstrumentLogo} alt="" width="40" height="40" />,
                    title: 'Центр-Инструмент',
                    role: PRIMARY_ROLE.ru,
                    period: 'Фев 2026 — н.в.',
                    desc: 'Интернет-магазин промышленного инструмента для частных клиентов и компаний.',
                    tags: ['Next.js', 'TypeScript', 'Node.js', 'Prisma', 'PostgreSQL']
                },
                {
                    slug: '6seniors',
                    shortTitle: '6Seniors',
                    summary: 'Менторинг по JavaScript',
                    contribution: 'Провожу прямые эфиры с разбором кода и показываю, как собрать fullstack-приложение шаг за шагом, от основ JavaScript до React и NestJS.',
                    icon: <img src={sixSeniorsLogo} alt="" width="40" height="40" />,
                    title: '6Seniors · JS-менторинг с нуля',
                    role: 'Ментор',
                    period: 'Июн 2024 — н.в.',
                    desc: '6Seniors — менторинг начинающих разработчиков от нуля до junior/middle, пошаговое создание fullstack-проекта с лучшими практиками и live coding.',
                    tags: ['React', 'NestJS', 'TypeScript', 'Live Coding', 'Менторинг'],
                    link: SIX_SENIORS_CHANNEL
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
                period: 'Июн 2024 — н.в.',
                desc: '6Seniors — менторинг начинающих разработчиков от нуля до junior/middle, пошаговое создание fullstack-проекта с лучшими практиками и live coding.',
                tags: ['React', 'NestJS', 'TypeScript', 'Live Coding', 'Менторинг']
            }
        ],
        mentoring: {
            label: 'Менторинг',
            title: 'Мои услуги',
            about: 'Помогаю начинающим освоить фронтенд и бэкенд. В веб-разработке с 2021 года, менторю с 2024-го. Несколько моих учеников уже трудоустроились.',
            helpTitle: 'С чем помогаю',
            helpItems: [
                'Основы фронтенда на JavaScript и TypeScript, интерфейсы на React и Next.js',
                'Бэкенд на Node.js и NestJS, API, авторизация и базы данных на PostgreSQL',
                'Выбор стека, архитектура и деплой на учебных примерах',
                'План обучения, разбор задач и ревью кода',
                'Подготовка к собеседованиям, помощь с резюме и знакомство с рекрутерами по возможности'
            ],
            disclaimer: 'Я занимаюсь именно менторингом, то есть помощью с обучением. Обещать 100% трудоустройство как на «говно-курсах» я не могу, особенно сейчас, когда рынок перенасыщен джунами.',
            priceTitle: 'Стоимость',
            prices: [
                { name: 'Быстрые и базовые вопросы', value: 'Бесплатно' },
                { name: 'Ознакомительный созвон', value: 'Бесплатно' },
                { name: 'Групповой менторинг', value: '750 ₽/час' },
                { name: 'Встречи 1 на 1', value: '1500 ₽/час' }
            ],
            cta: 'Записаться'
        },
        contact: {
            label: 'Контакты',
            quick: 'Быстрый доступ',
            title: 'Давайте работать вместе',
            desc: 'Открыт к новым возможностям, фрилансу и интересным коллаборациям.',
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
