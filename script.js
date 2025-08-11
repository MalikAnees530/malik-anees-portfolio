// Smooth scroll for nav links
const navLinks = document.querySelectorAll('nav ul li a[href^="#"]');
const navMenu = document.querySelector('nav ul');
const hamburger = document.querySelector('.hamburger');

navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();

    const targetId = link.getAttribute('href').substring(1);
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 58,
        behavior: 'smooth'
      });

      navLinks.forEach(a => a.classList.remove('active'));
      link.classList.add('active');

      navMenu?.classList.remove('active');
      if (hamburger) hamburger.textContent = '☰';
    }
  });
});

// Hamburger menu toggle
if (hamburger && navMenu) {
  hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.textContent = navMenu.classList.contains('active') ? '✕' : '☰';
  });
}

// Feedback form email validation with Abstract API
const feedbackForm = document.querySelector('.feedback-form');
if (feedbackForm) {
  feedbackForm.addEventListener('submit', async function (e) {
    e.preventDefault();

    const emailInput = document.getElementById('email').value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(emailInput)) {
      alert('Please enter a valid email address format.');
      return;
    }

    try {
      const apiKey = 'a2a99b2d6a0f479dbbcd8c8b257590a0'; // your API key
      const url = `https://emailvalidation.abstractapi.com/v1/?api_key=${apiKey}&email=${encodeURIComponent(emailInput)}`;

      const response = await fetch(url);
      const data = await response.json();

      console.log('Validation API Response:', data);

      const isFormatValid = data.is_valid_format?.value ?? false;
      const isSMTPValid = data.is_smtp_valid?.value ?? false;

      if (!isFormatValid || !isSMTPValid) {
        alert('Please enter an existing, deliverable email address.');
        return;
      }

      feedbackForm.submit();

    } catch (error) {
      console.error('Error validating email:', error);
      alert('Unable to validate email at the moment. Please try again later.');
    }
  });
}
