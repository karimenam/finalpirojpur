export type Language = 'en' | 'bn';

export interface NewsItem {
  id: string;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  tag: string;
  keywords: string[];
  publishedAt: string;
  featured: boolean;
}

export interface ServiceDetailItem {
  id: string;
  code: string;
  category: 'automation' | 'va';
  titleEn: string;
  titleBn: string;
  forWhomEn: string;
  forWhomBn: string;
  deliverablesEn: string[];
  deliverablesBn: string[];
  whyItMattersEn: string;
  whyItMattersBn: string;
  tierOneLabelEn: string;
  tierOneLabelBn: string;
  tierOnePrice: string;
  tierTwoLabelEn?: string;
  tierTwoLabelBn?: string;
  tierTwoPrice?: string;
  includedEn: string[];
  includedBn: string[];
}

export interface PackageItem {
  id: string;
  group: 'business' | 'influencer';
  nameEn: string;
  nameBn: string;
  price: string;
  summaryEn: string;
  summaryBn: string;
  featuresEn: string[];
  featuresBn: string[];
  featured?: boolean;
}

export interface AddonItem {
  id: string;
  nameEn: string;
  nameBn: string;
  price: string;
}

export interface PublicTestimonial {
  id: string;
  name: string;
  roleTitle: string;
  organization: string;
  service: string;
  message: string;
  createdAt: string;
}

export interface ChallengePayload {
  token: string;
  challenge: {
    leftNum: number;
    rightNum: number;
    issuedAt: number;
  };
}

export type PirojpurBoardType = 'lost-found' | 'rent-anything' | 'happy-post' | 'advice-complain';

export interface PirojpurCommunityPost {
  id: string;
  boardType: PirojpurBoardType;
  category: string;
  title: string;
  authorName: string;
  area: string;
  priceOrReward: string;
  summary: string;
  imageUrl: string | null;
  createdAt: string;
}
