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

// Feedback form email validation
const feedbackForm = document.querySelector('.feedback-form');
if (feedbackForm) {
  feedbackForm.addEventListener('submit', function (e) {
    const emailInput = document.getElementById('email').value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(emailInput)) {
      alert('Please enter a valid email address.');
      e.preventDefault();
    }
  });
}
