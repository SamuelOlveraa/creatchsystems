export interface NavItem {
  id: string;
  label: string;
}

export type ServiceIconKey =
  | 'web'
  | 'mobile'
  | 'branding'
  | 'stationery'
  | 'cameras'
  | 'design';

export interface ServiceItem {
  id: string;
  icon: ServiceIconKey;
  title: string;
  description: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}

export interface ContactApiResponse {
  message: string;
}
