$(document).ready(function () {
  // Mostrar/ocultar contraseña con efecto mejorado
  $('.show-password').click(function () {
    const passwordInput = $('#password');
    const icon = $(this).find('i');

    if (passwordInput.attr('type') === 'password') {
      passwordInput.attr('type', 'text');
      icon.removeClass('fa-eye').addClass('fa-eye-slash');
      $(this).css({
        'color': '#fd79a8',
        'transform': 'translateY(-50%) scale(1.2)'
      });
    } else {
      passwordInput.attr('type', 'password');
      icon.removeClass('fa-eye-slash').addClass('fa-eye');
      $(this).css({
        'color': 'rgba(255, 255, 255, 0.5)',
        'transform': 'translateY(-50%) scale(1)'
      });
    }
  });

  // Efecto hover en el botón de login mejorado
  $('.login-button').hover(
    function () {
      $(this).css({
        'transform': 'translateY(-5px)',
        'box-shadow': '0 15px 30px rgba(108, 92, 231, 0.6)',
        'letter-spacing': '1.5px'
      });
    },
    function () {
      $(this).css({
        'transform': 'translateY(0)',
        'box-shadow': '0 10px 20px rgba(108, 92, 231, 0.4)',
        'letter-spacing': '1px'
      });
    }
  );

  // Efecto de entrada para los campos
  $('.input-group input').each(function (index) {
    $(this).css('animation-delay', `${index * 0.15}s`);
    $(this).addClass('animate__animated animate__fadeIn');
  });

  // Efecto al hacer focus en los inputs
  $('input').focus(function () {
    $(this).parent().find('label').css('color', '#a29bfe');
    $(this).parent().find('.icon-label').css('color', '#fd79a8');
    $(this).css('border-color', '#a29bfe');
  }).blur(function () {
    if (!$(this).val()) {
      $(this).parent().find('label').css('color', 'rgba(255, 255, 255, 0.8)');
      $(this).parent().find('.icon-label').css('color', 'rgba(255, 255, 255, 0.7)');
    }
    $(this).css('border-color', 'rgba(255, 255, 255, 0.2)');
  });
});

// Modificar el submit del login con efectos mejorados
$(".login-form").submit(async function (event) {
  event.preventDefault();
  let api_base_url = "http://localhost:5000";
  const loginButton = $('.login-button');
  const buttonText = loginButton.find('span');
  const loadingDots = loginButton.find('.loading-dots');

  // Mostrar animación de carga
  buttonText.css('opacity', '0');
  loadingDots.css('display', 'flex');
  loginButton.css({
    'background': 'linear-gradient(135deg, #5c50cf, #e6689a)',
    'cursor': 'not-allowed'
  });

  let username = $("#username").val();
  let password = $("#password").val();

  try {
    let response = await fetch(`${api_base_url}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    let data = await response.json();

    // Ocultar animación de carga
    buttonText.css('opacity', '1');
    loadingDots.css('display', 'none');

    if (data.success) {
      // Efecto de confeti mejorado
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#6c5ce7', '#a29bfe', '#fd79a8', '#ffffff'],
        shapes: ['circle', 'square'],
        scalar: 1.2
      });

      // Animación de éxito
      loginButton.css('background', '#00b894');
      buttonText.text('¡ÉXITO!');

      // Guardar token y datos de usuario
      localStorage.setItem('authToken', data.token);
      localStorage.setItem('user', JSON.stringify(data.usuario));

      // Redirigir después de la animación
      setTimeout(() => {
        if (data.usuario.rol === 'admin') {
          window.location.href = "admin.html";
        } else {
          window.location.href = "index.html";
        }
      }, 1500);
    } else {
      // Animación de error
      loginButton.css('background', '#d63031');
      buttonText.text('ERROR');

      setTimeout(() => {
        loginButton.css({
          'background': 'linear-gradient(135deg, #6c5ce7, #fd79a8)',
          'cursor': 'pointer'
        });
        buttonText.text('ACCEDER');
      }, 1000);

      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: data.mensaje || 'Credenciales incorrectas',
        background: 'rgba(26, 26, 46, 0.95)',
        color: 'white',
        confirmButtonColor: '#6c5ce7',
        confirmButtonText: 'Entendido',
        backdrop: 'rgba(0,0,0,0.7)'
      });
    }
  } catch (error) {
    console.error("Error en la petición:", error);
    // Restaurar estado normal
    buttonText.css('opacity', '1');
    loadingDots.css('display', 'none');
    loginButton.css({
      'background': 'linear-gradient(135deg, #6c5ce7, #fd79a8)',
      'cursor': 'pointer'
    });

    Swal.fire({
      icon: 'error',
      title: 'Error de conexión',
      text: "No se pudo conectar con el servidor",
      background: 'rgba(26, 26, 46, 0.95)',
      color: 'white',
      confirmButtonColor: '#6c5ce7',
      confirmButtonText: 'Reintentar',
      backdrop: 'rgba(0,0,0,0.7)'
    });
  }
});