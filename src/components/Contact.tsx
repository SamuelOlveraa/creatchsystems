import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useForm } from 'react-hook-form';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { SITE_CONFIG, getWhatsAppUrl } from '../config/site';
import { sendContactMessage } from '../services/contactApi';
import { ContactFormData } from '../types';

type SubmitStatus = {
  type: 'success' | 'error';
  message: string;
} | null;

const Contact: React.FC = () => {
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>(null);
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormData>();

  const onSubmit = async (data: ContactFormData) => {
    setSubmitStatus(null);
    try {
      const response = await sendContactMessage(data);
      setSubmitStatus({
        type: 'success',
        message:
          response.message ||
          'Mensaje enviado correctamente. ¡Gracias por contactarnos!',
      });
      reset();
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : 'No pudimos enviar tu mensaje. Intenta nuevamente.';
      setSubmitStatus({
        type: 'error',
        message,
      });
    }
  };

  const whatsappUrl = getWhatsAppUrl();

  const contactInfo = [
    {
      icon: <Mail className="w-6 h-6 text-accent-white" />,
      title: 'Email',
      value: SITE_CONFIG.contact.email,
      link: `mailto:${SITE_CONFIG.contact.email}`,
    },
    ...(whatsappUrl && SITE_CONFIG.contact.whatsappDisplay
      ? [
          {
            icon: <Phone className="w-6 h-6 text-accent-white" />,
            title: 'WhatsApp',
            value: SITE_CONFIG.contact.whatsappDisplay,
            link: whatsappUrl,
          },
        ]
      : []),
    {
      icon: <MapPin className="w-6 h-6 text-accent-white" />,
      title: 'Ubicación',
      value: SITE_CONFIG.contact.location,
      link: SITE_CONFIG.contact.mapsUrl,
    },
  ];

  const inputBaseClasses =
    'w-full px-4 py-3 bg-dark text-white placeholder:text-white/50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-light transition-colors';

  return (
    <section id="contacto" className="section relative overflow-hidden">
      <div className="absolute inset-0 bg-black"></div>

      <div className="container-custom relative z-10">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          ref={ref}
        >
          <h2 className="section-title">Contacto</h2>
          <p className="max-w-2xl mx-auto mt-4 text-lg text-white">
            ¿Tienes un proyecto en mente? ¿Necesitas una cotización? ¡Contáctanos!
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-16">
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <div className="card h-full p-8">
              <h3 className="text-2xl font-rajdhani font-bold mb-6 text-white">
                Información de contacto
              </h3>

              <div className="space-y-6">
                {contactInfo.map((item) => (
                  <a
                    key={item.title}
                    href={item.link}
                    className="flex items-start gap-3 hover:text-primary-light transition-colors text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <div className="mt-1 flex-shrink-0">{item.icon}</div>
                    <div>
                      <h4 className="font-rajdhani font-semibold">
                        {item.title}
                      </h4>
                      <p className="text-white break-all">{item.value}</p>
                    </div>
                  </a>
                ))}
              </div>

              <div className="mt-10">
                <h4 className="font-rajdhani font-semibold mb-4 text-white">
                  Síguenos en redes sociales
                </h4>
                <div className="flex space-x-2">
                  <a
                    href={SITE_CONFIG.social.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Síguenos en Facebook"
                    className="w-10 h-10 text-white rounded-full bg-secondary border border-white flex items-center justify-center hover:bg-primary hover:text-white transition-all"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="lg:col-span-3"
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <div className="card">
              <h3 className="text-2xl font-rajdhani font-bold mb-6 text-white">
                Envíanos un mensaje
              </h3>

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="space-y-6"
              >
                {/* Honeypot anti-spam oculto para usuarios */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Sitio web</label>
                  <input
                    id="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    {...register('website')}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-white font-medium mb-2"
                    >
                      Nombre
                    </label>
                    <input
                      id="name"
                      type="text"
                      autoComplete="name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                      className={`${inputBaseClasses} ${
                        errors.name ? 'border-accent-red' : 'border-white/25'
                      }`}
                      placeholder="Tu nombre"
                      {...register('name', {
                        required: 'El nombre es requerido',
                        minLength: {
                          value: 2,
                          message: 'Ingresa al menos 2 caracteres',
                        },
                        maxLength: {
                          value: 100,
                          message: 'Máximo 100 caracteres',
                        },
                      })}
                    />
                    {errors.name && (
                      <p id="name-error" className="mt-1 text-red-400 text-sm">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-white font-medium mb-2"
                    >
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className={`${inputBaseClasses} ${
                        errors.email ? 'border-accent-red' : 'border-white/25'
                      }`}
                      placeholder="tu@email.com"
                      {...register('email', {
                        required: 'El email es requerido',
                        pattern: {
                          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                          message: 'Email inválido',
                        },
                      })}
                    />
                    {errors.email && (
                      <p id="email-error" className="mt-1 text-red-400 text-sm">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="block text-white font-medium mb-2"
                  >
                    Asunto
                  </label>
                  <input
                    id="subject"
                    type="text"
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={
                      errors.subject ? 'subject-error' : undefined
                    }
                    className={`${inputBaseClasses} ${
                      errors.subject ? 'border-accent-red' : 'border-white/25'
                    }`}
                    placeholder="Asunto del mensaje"
                    {...register('subject', {
                      required: 'El asunto es requerido',
                      minLength: {
                        value: 2,
                        message: 'Ingresa al menos 2 caracteres',
                      },
                      maxLength: {
                        value: 150,
                        message: 'Máximo 150 caracteres',
                      },
                    })}
                  />
                  {errors.subject && (
                    <p id="subject-error" className="mt-1 text-red-400 text-sm">
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-white font-medium mb-2"
                  >
                    Mensaje
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={
                      errors.message ? 'message-error' : undefined
                    }
                    className={`${inputBaseClasses} ${
                      errors.message ? 'border-accent-red' : 'border-white/25'
                    }`}
                    placeholder="Detalla tu proyecto o consulta"
                    {...register('message', {
                      required: 'El mensaje es requerido',
                      minLength: {
                        value: 10,
                        message: 'Cuéntanos al menos 10 caracteres',
                      },
                      maxLength: {
                        value: 3000,
                        message: 'Máximo 3000 caracteres',
                      },
                    })}
                  ></textarea>
                  {errors.message && (
                    <p id="message-error" className="mt-1 text-red-400 text-sm">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                {submitStatus && (
                  <div
                    role={submitStatus.type === 'error' ? 'alert' : 'status'}
                    aria-live="polite"
                    className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${
                      submitStatus.type === 'success'
                        ? 'border-accent-green/60 bg-accent-green/10 text-green-200'
                        : 'border-accent-red/60 bg-accent-red/10 text-red-200'
                    }`}
                  >
                    {submitStatus.type === 'success' ? (
                      <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-accent-green mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 flex-shrink-0 text-accent-red mt-0.5" />
                    )}
                    <span>{submitStatus.message}</span>
                  </div>
                )}

                <div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary w-full flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center">
                        <svg
                          className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <circle
                            className="opacity-20"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="3"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Enviando...
                      </span>
                    ) : (
                      <span className="flex items-center">
                        Enviar mensaje
                        <Send size={18} className="ml-3" />
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
