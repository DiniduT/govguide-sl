export type Language = "en" | "si" | "ta";

export type LocalizedText = Record<Language, string>;

export type LocalizedList = Record<Language, string[]>;

export interface ChecklistDocument {
  id: string;
  label: LocalizedText;
}

export interface ServiceStep {
  step: number;
  office: LocalizedText;
  instruction: LocalizedText;
}

export interface DocumentDownloadLink {
  form_name: LocalizedText;
  form_code?: string;
  download_url: string;
  is_direct_pdf?: boolean;
}

export interface OnlineServiceInfo {
  is_available: boolean;
  portal_name: LocalizedText | string;
  online_url: string;
  online_steps: LocalizedList | string[];
}

export interface DownloadsSection {
  section_title: LocalizedText;
  downloads_page_url: string;
  required_forms: Array<{
    form_name: LocalizedText;
    form_code?: string;
  }>;
}

export interface ServiceRecord {
  id: string;
  category: string;
  title: LocalizedText;
  department: LocalizedText;
  summary: LocalizedText;
  required_documents: {
    originals: ChecklistDocument[];
    certified_photocopies: ChecklistDocument[];
    photo_specifications: LocalizedText;
  };
  document_download_links?: DocumentDownloadLink[];
  downloads_section?: DownloadsSection;
  online_service?: OnlineServiceInfo;
  step_by_step_process: ServiceStep[];
  official_fees_lkr: LocalizedList;
  estimated_processing_time: LocalizedText;
  official_portal_url: string;
  secondary_urls?: string[];
  last_verified_date: string;
}

export interface VerifiedSource {
  id: string;
  name: LocalizedText;
  url: string;
  hotline?: string;
  scope: LocalizedText;
}

export interface OfficeTip {
  id: string;
  title: LocalizedText;
  detail: LocalizedText;
}

export interface ServicesKnowledgeBase {
  metadata: {
    version: string;
    last_updated: string;
    fallback_hotline: string;
    disclaimer: LocalizedText;
  };
  verified_sources: VerifiedSource[];
  office_tips: OfficeTip[];
  services: ServiceRecord[];
}

export interface ChatChecklistItem {
  id: string;
  label: string;
  labels?: Partial<Record<Language, string>>;
  category: "original" | "certified_copy" | "photo" | "form";
  serviceId?: string;
}

export interface ChatCitation {
  title: string;
  url: string;
}

export interface ChatResponsePayload {
  answer: string;
  grounded: boolean;
  matchedServiceIds: string[];
  checklistItems: ChatChecklistItem[];
  steps: string[];
  feesSummary: string;
  processingTime: string;
  citations: ChatCitation[];
  suggestHotline1919: boolean;
  quizQuestion?: string;
  quizOptions?: string[];
  newServiceAdded?: boolean;
  newlyCachedService?: ServiceRecord;
  mode?: "gemini" | "gemini-live-search" | "local-rag-fallback";
}
