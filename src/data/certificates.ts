import type { LocalizedText } from '@/context/LanguageContext';

export interface Certificate {
  id: string;
  title: LocalizedText;
  issuer: LocalizedText;
  date: LocalizedText;
  credentialId?: string;
  category: LocalizedText;
  tag: string;
  summary: LocalizedText;
  image: string;
  credentialUrl: string;
}

export const certificates: Certificate[] = [
  {
    id: 'vstep-b2-ussh',
    title: {
      en: 'VSTEP English Proficiency Certificate — Level B2 (CEFR B2)',
      vi: 'Chứng chỉ Năng lực Ngoại ngữ VSTEP — Bậc B2 (CEFR B2)',
    },
    issuer: {
      en: 'USSH-VNUHCM · University of Social Sciences & Humanities',
      vi: 'USSH-VNUHCM · Trường ĐH KHXH&NV — ĐHQG TP.HCM',
    },
    date: {
      en: 'Issued Jul 2026',
      vi: 'Cấp tháng 07/2026',
    },
    credentialId: 'QH58202503498',
    category: {
      en: 'LANGUAGE PROFICIENCY',
      vi: 'CHỨNG CHỈ NGOẠI NGỮ',
    },
    tag: 'CEFR B2',
    summary: {
      en: 'Officially verified 4-skill English proficiency certificate at CEFR B2 level issued by USSH-VNUHCM, publicly auditable via the university verification portal.',
      vi: 'Chứng chỉ tiếng Anh 4 kỹ năng bậc B2 theo khung năng lực CEFR do Trường ĐH KHXH&NV (ĐHQG TP.HCM) cấp, có thể tra cứu xác thực trực tiếp trên cổng văn bằng.',
    },
    image: '/images/certificates/vstep-b2.svg',
    credentialUrl:
      'https://vbcc.hcmussh.edu.vn/?type=11&certificateType=7&no=QH58202503498&fullName=Nguy%E1%BB%85n+Quang+Minh&dob=2006-05-08&__Invariant=dob',
  },
  {
    id: 'google-ai-fundamentals',
    title: {
      en: 'Google AI Fundamentals',
      vi: 'Google AI Fundamentals (Nền tảng Trí tuệ Nhân tạo)',
    },
    issuer: {
      en: 'GOOGLE · COURSERA (VERIFIED ON CREDLY)',
      vi: 'GOOGLE · COURSERA (XÁC THỰC TRÊN CREDLY)',
    },
    date: {
      en: 'Issued Nov 2026',
      vi: 'Cấp tháng 11/2026',
    },
    category: {
      en: 'PROFESSIONAL BADGE',
      vi: 'CHỨNG NHẬN CHUYÊN MÔN',
    },
    tag: 'ARTIFICIAL INTELLIGENCE',
    summary: {
      en: 'Verified Credly digital credential covering core Artificial Intelligence principles, prompt engineering, responsible AI practices, and practical workflow integration.',
      vi: 'Chứng nhận số xác thực trên Credly về các nguyên lý Trí tuệ Nhân tạo cốt lõi, kỹ thuật prompt, AI có trách nhiệm và ứng dụng thực tế vào quy trình làm việc.',
    },
    image: '/images/certificates/google-ai.svg',
    credentialUrl:
      'https://www.credly.com/badges/25f9c6a2-6a3e-4dae-84c9-ccfa553c03fc/linked_in_profile',
  },
];
