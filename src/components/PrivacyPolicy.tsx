import React from 'react';
import { Shield, Lock, Eye, FileText, Scale, Globe, Zap } from 'lucide-react';
import { motion } from 'motion/react';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="space-y-8 text-slate-300">
      <header className="border-b border-slate-800 pb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Shield className="text-blue-500" size={28} />
          Política de Privacidad y Términos de Servicio
        </h2>
        <p className="text-slate-500 text-sm mt-2">Última actualización: 03 de Abril, 2026</p>
      </header>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-widest text-xs">
          <FileText size={16} />
          <span>1. Aceptación de los Términos</span>
        </div>
        <p className="leading-relaxed">
          Al acceder y utilizar la plataforma <strong>MASTER MARKETING</strong>, usted acepta estar sujeto a estos términos y condiciones. Si no está de acuerdo con alguna parte de estos términos, no podrá utilizar nuestros servicios.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-widest text-xs">
          <Lock size={16} />
          <span>2. Protección de Datos (SaaS Enterprise)</span>
        </div>
        <p className="leading-relaxed">
          Implementamos medidas de seguridad de nivel empresarial para proteger su información. Sus datos de facturación, leads y estrategias de marketing están encriptados mediante protocolos SSL/TLS de 256 bits. No vendemos ni compartimos su información con terceros bajo ninguna circunstancia.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-widest text-xs">
          <Zap size={16} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-zap"><path d="M4 14.5 14 3 12 10h8L10 21.5 12 14H4z"/></Zap>
          <span>3. Periodo de Prueba Gratuita</span>
        </div>
        <p className="leading-relaxed">
          MASTER MARKETING ofrece un periodo de prueba de <strong>15 días naturales</strong> sin costo. Al finalizar este periodo, el acceso a las funciones premium se suspenderá a menos que se seleccione un plan de suscripción activo.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-widest text-xs">
          <Scale size={16} />
          <span>4. Uso de Inteligencia Artificial</span>
        </div>
        <p className="leading-relaxed">
          Nuestras herramientas de IA están diseñadas para asistir en la creación de contenido y gestión de leads. El usuario es el único responsable del contenido final publicado y de asegurar que cumple con las normativas locales de publicidad y protección al consumidor.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-widest text-xs">
          <Eye size={16} />
          <span>5. Transparencia y Auditoría</span>
        </div>
        <p className="leading-relaxed">
          Todas las acciones críticas dentro de la plataforma son registradas en los <em>Logs del Sistema</em> para su propia seguridad y auditoría interna. Usted tiene derecho a exportar sus datos en cualquier momento desde el panel de configuración.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-widest text-xs">
          <Globe size={16} />
          <span>6. Jurisdicción</span>
        </div>
        <p className="leading-relaxed">
          Estos términos se rigen por las leyes vigentes aplicables al comercio electrónico y protección de datos personales en el territorio de operación de la empresa matriz de MASTER MARKETING.
        </p>
      </section>

      <footer className="pt-8 border-t border-slate-800 text-slate-500 text-xs italic text-center">
        MASTER MARKETING S.A. © 2026 - Todos los derechos reservados.
      </footer>
    </div>
  );
};

export default PrivacyPolicy;
