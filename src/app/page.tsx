import { createClient } from '@/utils/supabase/server';
import HomeClient from './HomeClient';
import { Skills as DefaultSkills } from '@/Components/SkillsCard/constant';
import * as SiIcons from 'react-icons/si';
import * as TbIcons from 'react-icons/tb';
import * as FaIcons from 'react-icons/fa6';
import * as DiIcons from 'react-icons/di';
import * as LuIcons from 'react-icons/lu';
import * as VscIcons from 'react-icons/vsc';
import * as RiIcons from 'react-icons/ri';
import * as BiIcons from 'react-icons/bi';
import * as BsIcons from 'react-icons/bs';
import React from 'react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// All available icon maps from react-icons
const ICON_MAPS = [SiIcons, TbIcons, FaIcons, DiIcons, LuIcons, VscIcons, RiIcons, BiIcons, BsIcons];

// Common tech names and acronyms to their best matching React Icon
const SPECIAL_ALIASES: Record<string, string> = {
  gcp: 'SiGooglecloud',
  'google cloud': 'SiGooglecloud',
  'google cloud platform': 'SiGooglecloud',
  aws: 'TbBrandAmazon',
  amazon: 'TbBrandAmazon',
  'c#': 'TbBrandCSharp',
  csharp: 'TbBrandCSharp',
  '.net': 'SiDotnet',
  dotnet: 'SiDotnet',
  'next.js': 'TbBrandNextjs',
  nextjs: 'TbBrandNextjs',
  next: 'TbBrandNextjs',
  'node.js': 'SiNodedotjs',
  nodejs: 'SiNodedotjs',
  node: 'SiNodedotjs',
  'tailwind css': 'SiTailwindcss',
  tailwindcss: 'SiTailwindcss',
  tailwind: 'SiTailwindcss',
  postgres: 'SiPostgresql',
  postgresql: 'SiPostgresql',
  mongo: 'SiMongodb',
  mongodb: 'SiMongodb',
  motion: 'SiFramer',
  'framer motion': 'SiFramer',
  framer: 'SiFramer',
  js: 'SiJavascript',
  javascript: 'SiJavascript',
  ts: 'SiTypescript',
  typescript: 'SiTypescript',
  py: 'SiPython',
  python: 'SiPython',
  cpp: 'SiCplusplus',
  'c++': 'SiCplusplus',
  golang: 'SiGo',
  go: 'SiGo',
  docker: 'SiDocker',
  git: 'SiGit',
  github: 'SiGithub',
  html: 'SiHtml5',
  html5: 'SiHtml5',
  css: 'SiCss',
  css3: 'SiCss',
  react: 'SiReact',
  vue: 'SiVuedotjs',
  vuejs: 'SiVuedotjs',
  angular: 'SiAngular',
  graphql: 'SiGraphql',
  redis: 'SiRedis',
  mysql: 'SiMysql',
  sqlite: 'SiSqlite',
  supabase: 'SiSupabase',
  firebase: 'SiFirebase',
  figma: 'SiFigma',
  linux: 'SiLinux',
  azure: 'VscAzure',
};

function resolveIconComponent(identifier: string): React.ComponentType<any> | null {
  if (!identifier) return null;
  const trimmed = identifier.trim();
  if (!trimmed) return null;

  // Check aliases first (e.g. "gcp" -> "SiGooglecloud")
  const lowerRaw = trimmed.toLowerCase();
  if (SPECIAL_ALIASES[lowerRaw]) {
    const aliasName = SPECIAL_ALIASES[lowerRaw];
    for (const map of ICON_MAPS) {
      if ((map as any)[aliasName]) return (map as any)[aliasName];
    }
  }

  // 1. Exact match in any icon library
  for (const map of ICON_MAPS) {
    if ((map as any)[trimmed]) return (map as any)[trimmed];
  }

  // 2. Try common library prefixes: Si, TbBrand, Tb, Fa, Di, Lu, Vsc, Ri, Bi, Bs
  const clean = trimmed.replace(/[^a-zA-Z0-9]/g, '');
  if (!clean) return null;
  const capitalized = clean.charAt(0).toUpperCase() + clean.slice(1);
  const prefixes = ['Si', 'TbBrand', 'Tb', 'Fa', 'Di', 'Lu', 'Vsc', 'Ri', 'Bi', 'Bs'];
  for (const prefix of prefixes) {
    const candidate = prefix + capitalized;
    for (const map of ICON_MAPS) {
      if ((map as any)[candidate]) return (map as any)[candidate];
    }
  }

  // 3. Normalized lowercase search
  const lower = clean.toLowerCase();
  for (const map of ICON_MAPS) {
    for (const key of Object.keys(map)) {
      const kLower = key.toLowerCase();
      if (
        kLower === lower || 
        kLower === 'si' + lower || 
        kLower === 'tbbrand' + lower || 
        kLower === 'fa' + lower || 
        kLower === 'di' + lower
      ) {
        return (map as any)[key];
      }
    }
  }

  return null;
}

// Universal helper to resolve icon (React component, image URL, or SVG)
function getIconComponent(rawIcon: any, fallbackName?: string) {
  if (React.isValidElement(rawIcon)) {
    return rawIcon;
  }

  const iconStr = typeof rawIcon === 'string' && rawIcon.trim().length > 0 
    ? rawIcon.trim() 
    : (typeof fallbackName === 'string' ? fallbackName.trim() : '');

  if (!iconStr) return null;

  // Direct image URL or SVG file path
  if (
    iconStr.startsWith('http://') || 
    iconStr.startsWith('https://') || 
    iconStr.startsWith('/') || 
    iconStr.startsWith('data:image/') ||
    /\.(svg|png|jpg|jpeg|webp|ico)(\?.*)?$/i.test(iconStr)
  ) {
    return (
      <img 
        src={iconStr} 
        alt="" 
        className="w-4 h-4 object-contain inline-block" 
      />
    );
  }

  const IconComponent = resolveIconComponent(iconStr);
  if (IconComponent) {
    return React.createElement(IconComponent);
  }

  if (fallbackName && fallbackName !== iconStr) {
    const FallbackIcon = resolveIconComponent(fallbackName);
    if (FallbackIcon) {
      return React.createElement(FallbackIcon);
    }
  }

  return null;
}

function parseSkillsArray(val: any): any[] {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {
      return [];
    }
  }
  return [];
}

function processSkillsWithIcons(rawInput: any) {
  const skillsArray = parseSkillsArray(rawInput);
  if (!skillsArray.length) return [];
  return skillsArray.map(skill => {
    if (!skill) return null;
    if (typeof skill === 'string') {
      return {
        name: skill,
        Icon: getIconComponent(skill, skill)
      };
    }
    const name = skill.name || skill.title || skill.skill_name || '';
    const rawIcon = skill.Icon ?? skill.icon ?? skill.icon_name ?? skill.iconName;
    return {
      ...skill,
      name,
      Icon: getIconComponent(rawIcon, name)
    };
  }).filter(Boolean);
}

export default async function Page() {
  const supabase = await createClient();

  // 1. Fetch hero data
  let heroData = null;
  try {
    const { data, error } = await supabase
      .from('home_hero')
      .select('*')
      .order('id', { ascending: false })
      .limit(1);

    if (error) {
      console.warn('[Supabase CMS] Error fetching home_hero:', error.message);
    } else if (data && data.length > 0) {
      heroData = data[0];
    }
  } catch (e: any) {
    console.warn('[Supabase CMS] Exception fetching home_hero:', e.message);
  }

  // 2. Fetch experience data
  let experiencesData = null;
  try {
    const { data, error } = await supabase
      .from('home_experiences')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      console.warn('[Supabase CMS] Error fetching home_experiences:', error.message);
    } else if (data && data.length > 0) {
      experiencesData = data;
    }
  } catch (e: any) {
    console.warn('[Supabase CMS] Exception fetching home_experiences:', e.message);
  }

  // 3. Fetch academics data
  let academicsData = null;
  try {
    const { data, error } = await supabase
      .from('home_academics')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      console.warn('[Supabase CMS] Error fetching home_academics:', error.message);
    } else if (data && data.length > 0) {
      academicsData = data;
    }
  } catch (e: any) {
    console.warn('[Supabase CMS] Exception fetching home_academics:', e.message);
  }

  // 4. Fetch skills data (supports both home_skills and skills table, and single-row or multi-row schema)
  let skillsData: any = null;
  try {
    // Try home_skills first
    const { data, error } = await supabase
      .from('home_skills')
      .select('*')
      .order('id', { ascending: false })
      .limit(1);

    if (error) {
      console.warn('[Supabase CMS] Error fetching home_skills:', error.message);
    } else if (data && data.length > 0) {
      skillsData = data[0];
    }
  } catch (e: any) {
    console.warn('[Supabase CMS] Exception fetching home_skills:', e.message);
  }

  // Fallback: Check if user created a 'skills' table instead
  if (!skillsData) {
    try {
      const { data, error } = await supabase.from('skills').select('*');
      if (!error && data && data.length > 0) {
        if (data[0].frontend || data[0].backend || data[0].services || data[0].database) {
          skillsData = data[data.length - 1];
        } else if (data[0].category || data[0].category_name) {
          skillsData = {
            frontend: data.filter(d => (d.category || d.category_name)?.toLowerCase() === 'frontend'),
            backend: data.filter(d => (d.category || d.category_name)?.toLowerCase() === 'backend'),
            services: data.filter(d => (d.category || d.category_name)?.toLowerCase() === 'services'),
            database: data.filter(d => ['database', 'databases', 'db'].includes((d.category || d.category_name)?.toLowerCase())),
          };
        }
      }
    } catch (e) {}
  }

  // Fallbacks if data doesn't exist in Supabase
  const defaultHero = {
    statusText: 'Open to internships & collaborations',
    title: "Hey, I'm Diogo.",
    subtitle: 'I build with AI, data & the web.',
    description: '18-year-old developer from Portugal 🇵🇹, studying <strong class="text-[var(--text)] font-semibold">Computer Science & Business at Trinity College Dublin</strong>. I\'ve spent the last year shipping AI and data science work at <strong class="text-[var(--text)] font-semibold">BI4ALL</strong> — from voice agents to full-stack apps.',
    githubUrl: 'https://github.com/diogomufasa',
    projectsShipped: '8+',
    experienceYears: '1 yr+',
    location: 'Dublin 🇮🇪'
  };

  const defaultExperiences = [
    {
      logo: "/logos/bi4all-logo.svg",
      companyName: "BI4ALL",
      position: "Trainee",
      engagedDuration: "1 year",
      skills: ['AI and Data Science'],
      jobType: "Remote",
      workingHours: "Part-time"
    },
    {
      logo: "/logos/bi4all-logo.svg",
      companyName: "BI4ALL",
      position: "Internship",
      engagedDuration: "2 months",
      skills: ['Python', 'AI & Machine Learning'],
      jobType: "Hybrid",
      workingHours: "Full-time"
    }
  ];

  const defaultAcademics = [
    {
      logo: "/logos/tcd-logo.png",
      collegeName: "Trinity College Dublin",
      courseName: "BSc Computer Science and Business",
      courseDuration: "2026 - present"
    },
    {
      logo: "/logos/maristas-logo.svg",
      collegeName: "Colegio Marista de Carcavelos",
      courseName: "Secondary/High School",
      courseDuration: "2023 - 2026"
    }
  ];

  // Process skills to attach icon components
  const finalSkills = {
    frontend: processSkillsWithIcons(skillsData?.frontend || DefaultSkills.frontend),
    backend: processSkillsWithIcons(skillsData?.backend || DefaultSkills.backend),
    services: processSkillsWithIcons(skillsData?.services || DefaultSkills.services),
    database: processSkillsWithIcons(skillsData?.database || DefaultSkills.database)
  };

  const finalHero = heroData || defaultHero;
  const finalExperiences = experiencesData || defaultExperiences;
  const finalAcademics = academicsData || defaultAcademics;

  return (
    <HomeClient 
      hero={finalHero} 
      experiences={finalExperiences} 
      academics={finalAcademics} 
      skills={finalSkills} 
    />
  );
}
