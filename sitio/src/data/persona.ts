// Juan Esteban's public details, used by the 3D room and the flat version.
export const persona = {
  nombre: 'Juan Esteban López',
  oficio: 'Estudiante de arquitectura',
  presentacion: 'Estudio arquitectura en la Universidad Católica de Pereira. Guardo cada proyecto en un cuadernito, de la primera idea a la entrega final.',
  ciudad: 'Pereira, Colombia',
  hace: ['Diseño arquitectónico', 'Modelado 3D', 'Elaboración y ambientación de planos', 'Diagramación de láminas', 'Análisis urbano', 'Maquetería'],
  vias: [
    { nombre: 'Correo', texto: 'juaneslopez05@gmail.com', href: 'mailto:juaneslopez05@gmail.com' },
    { nombre: 'WhatsApp', texto: '315 720 2037', href: 'https://wa.me/573157202037' },
    { nombre: 'Instagram', texto: '@j.el05', href: 'https://www.instagram.com/j.el05/' },
    { nombre: 'UNO A UNO', texto: '@unoauno.design', href: 'https://www.instagram.com/unoauno.design/' },
  ],
  /** Portrait photo (4:5) in public/, e.g. '/juan-esteban.webp'. Until it exists, its space is reserved. */
  foto: null as string | null,
  /** Path to the résumé PDF once there is a publishable version, e.g. '/cv.pdf'. */
  cv: '/hoja-de-vida.pdf' as string | null,
};
