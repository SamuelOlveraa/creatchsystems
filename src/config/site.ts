import { NavItem, ServiceItem } from '../types';

export const SITE_CONFIG = {
  brand: {
    name: 'CREATECH',
    subname: 'SYSTEMS',
    fullName: 'CREATECH SYSTEMS SOLUCIONES DIGITALES',
    tagline: 'Soluciones digitales para el presente y el futuro.',
  },
  contact: {
    email: 'createchsystems.sd@gmail.com',
    // Cuando tengas número, agrega lada + 10 dígitos (ej. "5212461234567" y "+52 246 123 4567")
    whatsappNumber: '',
    whatsappDisplay: '',
    location: 'Tlaxcala, México',
    mapsUrl: 'https://maps.app.goo.gl/ffbV1fH4PrSsVXSy9',
  },
  social: {
    facebookUrl: 'https://www.facebook.com/profile.php?id=61577041768557',
  },
} as const;

export const getWhatsAppUrl = (): string | null => {
  const digits = SITE_CONFIG.contact.whatsappNumber.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : null;
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'quienes-somos', label: 'Quiénes Somos' },
  { id: 'servicios', label: 'Servicios' },
  { id: 'enfoque', label: 'Enfoque' },
  { id: 'contacto', label: 'Contacto' },
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'desarrollo-web',
    icon: 'web',
    title: 'Desarrollo Web',
    description:
      'Diseñamos y construimos sitios web potentes que no solo lucen increíbles, sino que también están optimizados para atraer y convertir a tus visitantes en clientes.',
  },
  {
    id: 'apps-moviles',
    icon: 'mobile',
    title: 'Apps Móviles',
    description:
      'Transformamos tus ideas en aplicaciones móviles intuitivas para multiplataformas, ofreciendo una experiencia de usuario excepcional que mantendrá a tus clientes conectados.',
  },
  {
    id: 'branding',
    icon: 'branding',
    title: 'Branding',
    description:
      'Creamos una identidad de marca memorable que va más allá de un logo. Capturamos la esencia de tu negocio para que destaques y conectes genuinamente con tu audiencia.',
  },
  {
    id: 'papeleria-digital',
    icon: 'stationery',
    title: 'Papelería Digital',
    description:
      'Diseñamos toda la papelería digital esencial para tu negocio: desde elegantes hojas membretadas y tarjetas de presentación hasta firmas electrónicas profesionales que refuerzan tu imagen de marca.',
  },
  {
    id: 'sistemas-camaras',
    icon: 'cameras',
    title: 'Sistemas de Cámaras',
    description:
      'Instalamos y configuramos sistemas de vigilancia avanzados para tu hogar o negocio, brindándote la tranquilidad y el control total que necesitas para proteger lo que más te importa.',
  },
  {
    id: 'diseno-grafico',
    icon: 'design',
    title: 'Diseño Gráfico',
    description:
      'Creamos diseños gráficos impactantes para tus redes sociales, campañas publicitarias y cualquier material visual, asegurando que tu mensaje capte la atención y resuene con tu público objetivo.',
  },
];
