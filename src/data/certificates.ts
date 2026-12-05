export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialId?: string;
  category: string;
  tag: string;
  summary: string;
  image: string;
  credentialUrl: string;
}

export const certificates: Certificate[] = [
  {
    id: 'vstep-b2-ussh',
    title: 'VSTEP English Proficiency Certificate — Level B2 (CEFR B2)',
    issuer: 'USSH-VNUHCM · ĐH KHXH&NV — ĐHQG TP.HCM',
    date: 'Issued Jul 2026',
    credentialId: 'QH58202503498',
    category: 'LANGUAGE PROFICIENCY',
    tag: 'CEFR B2',
    summary:
      'Officially verified 4-skill English proficiency certificate at CEFR B2 level issued by the University of Social Sciences and Humanities (VNUHCM), audited directly via the university credential portal.',
    image: '/images/certificates/vstep-b2.svg',
    credentialUrl:
      'https://vbcc.hcmussh.edu.vn/?type=11&certificateType=7&no=QH58202503498&fullName=Nguy%E1%BB%85n+Quang+Minh&dob=2006-05-08&__Invariant=dob',
  },
  {
    id: 'google-ai-fundamentals',
    title: 'Google AI Fundamentals',
    issuer: 'GOOGLE · COURSERA (VERIFIED ON CREDLY)',
    date: 'Issued Nov 2026',
    category: 'PROFESSIONAL BADGE',
    tag: 'ARTIFICIAL INTELLIGENCE',
    summary:
      'Verified Credly digital credential covering core Artificial Intelligence principles, prompt engineering, responsible AI practices, and practical workflow integration.',
    image: '/images/certificates/google-ai.svg',
    credentialUrl:
      'https://www.credly.com/badges/25f9c6a2-6a3e-4dae-84c9-ccfa553c03fc/linked_in_profile',
  },
];
