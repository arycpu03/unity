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
});