// Navegación suave al hacer clic en los enlaces del menú
document.addEventListener('DOMContentLoaded', function() {
  const enlaces = document.querySelectorAll('nav a[href^="#"]');
  
  enlaces.forEach(enlace => {
    enlace.addEventListener('click', function(e) {
      e.preventDefault();
      
      const seccionId = this.getAttribute('href');
      
      if(seccionId === '#') return;
      
      const seccion = document.querySelector(seccionId);
      
      if(seccion) {
        window.scrollTo({
          top: seccion.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });
  
  // Animación para los elementos al hacer scroll
  const animarAlScroll = function() {
    const elementos = document.querySelectorAll('.funcionalidad, .valor, .entrada-blog, .paso');
    
    elementos.forEach(elemento => {
      const posicionElemento = elemento.getBoundingClientRect().top;
      const alturaPantalla = window.innerHeight;
      
      if(posicionElemento < alturaPantalla - 100) {
        elemento.style.opacity = '1';
        elemento.style.transform = 'translateY(0)';
      }
    });
  };
  
  // Inicialmente ocultar elementos para animación
  const elementosAnimados = document.querySelectorAll('.funcionalidad, .valor, .entrada-blog, .paso');
  elementosAnimados.forEach(elemento => {
    elemento.style.opacity = '0';
    elemento.style.transform = 'translateY(50px)';
    elemento.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });
  
  // Ejecutar animación al cargar la página
  animarAlScroll();
  
  // Ejecutar animación al hacer scroll
  window.addEventListener('scroll', animarAlScroll);
  
  // Validación del formulario de contacto
  const formularioContacto = document.querySelector('.formulario-contacto');
  
  if(formularioContacto) {
    formularioContacto.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const nombre = document.getElementById('nombre');
      const email = document.getElementById('email');
      const mensaje = document.getElementById('mensaje');
      let esValido = true;
      
      if(nombre.value.trim() === '') {
        mostrarError(nombre, 'El nombre es obligatorio');
        esValido = false;
      } else {
        quitarError(nombre);
      }
      
      if(email.value.trim() === '') {
        mostrarError(email, 'El email es obligatorio');
        esValido = false;
      } else if(!validarEmail(email.value)) {
        mostrarError(email, 'El email no es válido');
        esValido = false;
      } else {
        quitarError(email);
      }
      
      if(mensaje.value.trim() === '') {
        mostrarError(mensaje, 'El mensaje es obligatorio');
        esValido = false;
      } else {
        quitarError(mensaje);
      }
      
      if(esValido) {
        // Aquí se enviaría el formulario a un servidor
        // Por ahora solo mostramos un mensaje de éxito
        const btnEnviar = document.querySelector('.btn-enviar');
        const textoOriginal = btnEnviar.textContent;
        
        btnEnviar.textContent = 'Enviando...';
        btnEnviar.disabled = true;
        
        setTimeout(() => {
          formularioContacto.reset();
          btnEnviar.textContent = textoOriginal;
          btnEnviar.disabled = false;
          
          const mensajeExito = document.createElement('div');
          mensajeExito.className = 'mensaje-exito';
          mensajeExito.textContent = '¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.';
          mensajeExito.style.backgroundColor = 'rgba(39, 174, 96, 0.2)';
          mensajeExito.style.color = 'white';
          mensajeExito.style.padding = '15px';
          mensajeExito.style.borderRadius = '5px';
          mensajeExito.style.marginBottom = '20px';
          
          formularioContacto.prepend(mensajeExito);
          
          setTimeout(() => {
            mensajeExito.remove();
          }, 5000);
        }, 2000);
      }
    });
  }
  
  // Funciones auxiliares para validación
  function mostrarError(elemento, mensaje) {
    const contenedorCampo = elemento.parentElement;
    const mensajeError = document.createElement('p');
    
    // Eliminar mensaje de error previo si existe
    const errorPrevio = contenedorCampo.querySelector('.mensaje-error');
    if(errorPrevio) {
      errorPrevio.remove();
    }
    
    mensajeError.textContent = mensaje;
    mensajeError.className = 'mensaje-error';
    mensajeError.style.color = '#e74c3c';
    mensajeError.style.fontSize = '0.8rem';
    mensajeError.style.marginTop = '5px';
    
    contenedorCampo.appendChild(mensajeError);
    elemento.style.borderColor = '#e74c3c';
  }
  
  function quitarError(elemento) {
    const contenedorCampo = elemento.parentElement;
    const errorPrevio = contenedorCampo.querySelector('.mensaje-error');
    
    if(errorPrevio) {
      errorPrevio.remove();
    }
    
    elemento.style.borderColor = '';
  }
  
  function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }
  
  // Cambio de idioma
  const selectorIdioma = document.querySelector('.idioma select');
  
  if(selectorIdioma) {
    selectorIdioma.addEventListener('change', function() {
      const idioma = this.value;
      // Aquí se implementaría la lógica para cambiar el idioma
      // Por ahora solo mostramos un mensaje en consola
      console.log(`Cambiando idioma a: ${idioma}`);
    });
  }

  // FUNCIONALIDAD DEL CHATBOT
  const chatbotToggle = document.getElementById('chatbot-toggle');
  const chatbotWindow = document.getElementById('chatbot-window');
  const chatbotClose = document.getElementById('chatbot-close');
  const chatbotInput = document.getElementById('chatbot-input');
  const chatbotSend = document.getElementById('chatbot-send');
  const chatbotMessages = document.getElementById('chatbot-messages');

  // Estado del chatbot para recolección de datos
  let estadoChatbot = {
    recogiendoDatos: false,
    paso: 0, // 0: inicial, 1: nombre, 2: email, 3: telefono, 4: completado
    datosCliente: {
      nombre: '',
      email: '',
      telefono: ''
    }
  };

  // Respuestas predefinidas del chatbot
  const respuestasChatbot = {
    'hola': '¡Hola! ¿En qué puedo ayudarte hoy?',
    'servicios': 'Ofrecemos servicios de control de acceso, gestión de visitantes, y sistemas de seguridad inteligentes.',
    'precios': 'Nuestros precios varían según las necesidades específicas. ¿Te gustaría que un asesor se ponga en contacto contigo?',
    'contacto': 'Para conectarte con un asesor, necesito algunos datos de contacto. ¿Podrías proporcionármelos?',
    'horarios': 'Nuestro horario de atención es de lunes a viernes de 8:00 AM a 6:00 PM.',
    'soporte': 'Ofrecemos soporte técnico 24/7 para todos nuestros clientes.',
    'demo': 'Puedes solicitar una demostración gratuita. Para coordinarla, necesito tus datos de contacto.',
    'instalacion': 'Nuestro equipo técnico se encarga de toda la instalación y configuración del sistema.',
    'seguridad': 'Utilizamos tecnología de última generación para garantizar la máxima seguridad en el control de acceso.',
    'gracias': '¡De nada! ¿Hay algo más en lo que pueda ayudarte?',
    'adios': '¡Hasta luego! No dudes en contactarnos si necesitas más información.',
    'asesor': 'Para conectarte con un asesor, necesito recopilar algunos datos de contacto. ¿Estás de acuerdo?',
    'si': 'Perfecto, comencemos. ¿Cuál es tu nombre completo?',
    'no': 'Entiendo. ¿Hay algo más en lo que pueda ayudarte sin necesidad de contacto directo?'
  };

  // Función para validar email
  function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }

  // Función para validar teléfono
  function validarTelefono(telefono) {
    const regex = /^[\d\s\+\-\(\)]{7,15}$/;
    return regex.test(telefono.trim());
  }

  // Función para enviar datos del cliente a los asesores
  async function enviarDatosAsesor(datosCliente) {
    const emailAsesor = 'unityaccess56@gmail.com';
    
    try {
      // Enviar datos al servidor de email
      const response = await fetch('http://localhost:5000/api/enviar-lead', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          datosCliente: datosCliente
        })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        console.log('✅ Email enviado exitosamente:', result.message);
        console.log('📧 Destinatario:', emailAsesor);
        console.log('📋 Lead:', `${datosCliente.nombre} - ${datosCliente.email}`);
      } else {
        console.error('❌ Error al enviar email:', result.error);
        // Fallback: mostrar datos en consola si falla el envío
        console.log('📧 Datos que se intentaron enviar a:', emailAsesor);
        console.log('📄 Datos del cliente:', datosCliente);
      }
      
    } catch (error) {
      console.error('❌ Error de conexión con el servidor de email:', error);
      // Fallback: mostrar datos en consola si no hay conexión
      console.log('📧 Datos que se intentaron enviar a:', emailAsesor);
      console.log('📄 Datos del cliente:', datosCliente);
      console.log('⚠️ Nota: Asegúrate de que el servidor de email esté ejecutándose en puerto 5000');
    }
    
    // Resetear datos del cliente para próxima conversación
    estadoChatbot.datosCliente = {
      nombre: '',
      email: '',
      telefono: ''
    };
    estadoChatbot.paso = 0;
  }

  // Función para obtener respuesta del chatbot
  function obtenerRespuestaChatbot(mensaje) {
    const mensajeLower = mensaje.toLowerCase().trim();
    
    // Si estamos recopilando datos de contacto
    if (estadoChatbot.recogiendoDatos) {
      switch (estadoChatbot.paso) {
        case 1: // Recopilando nombre
          if (mensaje.trim().length >= 2) {
            estadoChatbot.datosCliente.nombre = mensaje.trim();
            estadoChatbot.paso = 2;
            return `Gracias ${estadoChatbot.datosCliente.nombre}. Ahora necesito tu correo electrónico:`;
          } else {
            return 'Por favor, ingresa un nombre válido (mínimo 2 caracteres):';
          }
          
        case 2: // Recopilando email
          if (validarEmail(mensaje.trim())) {
            estadoChatbot.datosCliente.email = mensaje.trim();
            estadoChatbot.paso = 3;
            return 'Perfecto. Por último, ¿cuál es tu número de teléfono?';
          } else {
            return 'Por favor, ingresa un correo electrónico válido (ejemplo: nombre@correo.com):';
          }
          
        case 3: // Recopilando teléfono
           if (validarTelefono(mensaje)) {
             estadoChatbot.datosCliente.telefono = mensaje.trim();
             estadoChatbot.paso = 4;
             estadoChatbot.recogiendoDatos = false;
             
             // Enviar datos por email
             enviarDatosAsesor(estadoChatbot.datosCliente);
             
             return `¡Excelente! He registrado tus datos:\n\n📝 Nombre: ${estadoChatbot.datosCliente.nombre}\n📧 Email: ${estadoChatbot.datosCliente.email}\n📱 Teléfono: ${estadoChatbot.datosCliente.telefono}\n\n✅ Tus datos han sido enviados a nuestro equipo de asesores.\nUn asesor se pondrá en contacto contigo en las próximas 24 horas. ¿Hay algo más en lo que pueda ayudarte?`;
           } else {
             return 'Por favor, ingresa un número de teléfono válido (7-15 dígitos, puede incluir espacios, +, -, paréntesis):';
           }
      }
    }
    
    // Detectar solicitudes de contacto con asesor
    if (mensajeLower.includes('asesor') || mensajeLower.includes('contacto') || 
        mensajeLower.includes('hablar') || mensajeLower.includes('comunicar') ||
        mensajeLower.includes('precios') || mensajeLower.includes('demo') ||
        mensajeLower.includes('cotizar') || mensajeLower.includes('información')) {
      estadoChatbot.recogiendoDatos = true;
      estadoChatbot.paso = 1;
      return 'Para conectarte con un asesor especializado, necesito recopilar algunos datos de contacto. ¿Cuál es tu nombre completo?';
    }
    
    // Respuestas afirmativas para iniciar recopilación
    if (mensajeLower.includes('si') || mensajeLower.includes('sí') || 
        mensajeLower.includes('ok') || mensajeLower.includes('vale') ||
        mensajeLower.includes('de acuerdo') || mensajeLower.includes('acepto')) {
      if (!estadoChatbot.recogiendoDatos && estadoChatbot.paso === 0) {
        estadoChatbot.recogiendoDatos = true;
        estadoChatbot.paso = 1;
        return 'Perfecto, comencemos. ¿Cuál es tu nombre completo?';
      }
    }
    
    // Buscar palabras clave en el mensaje
    for (const [clave, respuesta] of Object.entries(respuestasChatbot)) {
      if (mensajeLower.includes(clave)) {
        return respuesta;
      }
    }
    
    // Respuesta por defecto
    return 'Gracias por tu mensaje. ¿Te gustaría hablar con un asesor especializado? Puedo ayudarte a conectarte con uno.';
  }

  // Función para agregar mensaje al chat
  function agregarMensaje(mensaje, esUsuario = false) {
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = `message ${esUsuario ? 'user-message' : 'bot-message'}`;
    
    const span = document.createElement('span');
    span.textContent = mensaje;
    mensajeDiv.appendChild(span);
    
    chatbotMessages.appendChild(mensajeDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  // Función para enviar mensaje
  function enviarMensaje() {
    const mensaje = chatbotInput.value.trim();
    
    if (mensaje === '') return;
    
    // Agregar mensaje del usuario
    agregarMensaje(mensaje, true);
    
    // Limpiar input
    chatbotInput.value = '';
    
    // Simular tiempo de respuesta del bot
    setTimeout(() => {
      const respuesta = obtenerRespuestaChatbot(mensaje);
      agregarMensaje(respuesta, false);
    }, 1000);
  }

  // Event listeners del chatbot
  if (chatbotToggle) {
    chatbotToggle.addEventListener('click', function() {
      chatbotWindow.style.display = chatbotWindow.style.display === 'flex' ? 'none' : 'flex';
    });
  }

  if (chatbotClose) {
    chatbotClose.addEventListener('click', function() {
      chatbotWindow.style.display = 'none';
    });
  }

  if (chatbotSend) {
    chatbotSend.addEventListener('click', enviarMensaje);
  }

  if (chatbotInput) {
    chatbotInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        enviarMensaje();
      }
    });
  }

  // Cerrar chatbot al hacer clic fuera de él
  document.addEventListener('click', function(e) {
    if (!chatbotToggle.contains(e.target) && !chatbotWindow.contains(e.target)) {
      chatbotWindow.style.display = 'none';
    }
  });
});