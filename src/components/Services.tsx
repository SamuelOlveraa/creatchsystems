import React from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import {
  Globe,
  Smartphone,
  Palette,
  FileText,
  Camera,
  Lightbulb,
} from 'lucide-react';
import { SERVICES_DATA } from '../config/site';
import { ServiceIconKey } from '../types';

const SERVICE_ICONS: Record<ServiceIconKey, React.ReactNode> = {
  web: <Globe className="w-10 h-10 text-white" />,
  mobile: <Smartphone className="w-10 h-10 text-white" />,
  branding: <Palette className="w-10 h-10 text-white" />,
  stationery: <FileText className="w-10 h-10 text-white" />,
  cameras: <Camera className="w-10 h-10 text-white" />,
  design: <Lightbulb className="w-10 h-10 text-white" />,
};

const Services: React.FC = () => {
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 },
  };

  return (
    <section id="servicios" className="section relative">
      <div className="absolute inset-0 bg-black"></div>
      <div className="container-custom relative z-10">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          ref={ref}
        >
          <h2 className="section-title">Nuestros Servicios</h2>
          <p className="max-w-2xl mx-auto mt-4 text-white">
            Ofrecemos soluciones tecnológicas integrales diseñadas para transformar tu presencia digital y optimizar cada uno de tus procesos.
          </p>
          <p className="max-w-2xl mx-auto mt-4 text-white">
            Nuestro enfoque combina creatividad, tecnología y estrategia para brindarte resultados funcionales, innovadores y alineados con los objetivos reales de tu marca.
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={container}
          initial="hidden"
          animate={inView ? 'show' : ''}
        >
          {SERVICES_DATA.map((service) => (
            <motion.div
              key={service.id}
              className="card group hover:translate-y-[-5px]"
              variants={item}
              transition={{ duration: 0.3 }}
            >
              <div className="flex flex-col h-full">
                <div className="mb-4 p-3 rounded-full bg-primary inline-flex w-fit border border-white group-hover:border-secondary transition-colors duration-300">
                  {SERVICE_ICONS[service.icon]}
                </div>
                <h3 className="font-rajdhani font-bold mb-2 text-white">
                  {service.title}
                </h3>
                <p className="text-white flex-grow">{service.description}</p>
                <div className="mt-4 pt-4 border-t border-primary">
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById('contacto')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }
                    className="text-white font-rajdhani font-medium hover:underline flex items-center"
                  >
                    Solicitar información
                    <span className="ml-1 transform group-hover:translate-x-1 transition-transform duration-300">
                      →
                    </span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Services;
