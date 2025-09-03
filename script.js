// Select elements
const navLinks = document.querySelectorAll('nav ul li a[href^="#"]');
const navMenu = document.querySelector('nav ul');
const hamburger = document.querySelector('.hamburger');

// Smooth scroll for nav links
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

      // Highlight active link
      navLinks.forEach(a => a.classList.remove('active'));
      link.classList.add('active');

      // Close mobile menu if open
      if (navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        if (hamburger) hamburger.textContent = '☰';
      }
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
    e.preventDefault(); // prevent immediate submission

    const emailInput = document.getElementById('email').value.trim();
    const feedbackText = document.getElementById('message').value.trim(); // textarea id="message"
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Check if feedback is empty
    if (!feedbackText) {
      alert('Please enter your feedback before submitting.');
      return;
    }

    // Basic email format validation
    if (!emailPattern.test(emailInput)) {
      alert('Please enter a valid email address format.');
      return;
    }

    try {
      // Abstract API email verification
      const apiKey = 'a2a99b2d6a0f479dbbcd8c8b257590a0'; // Replace with your API key
      const response = await fetch(`https://emailvalidation.abstractapi.com/v1/?api_key=${apiKey}&email=${encodeURIComponent(emailInput)}`);
      const data = await response.json();

      if (!data.is_valid_format.value || !data.is_smtp_valid.value) {
        alert('Please enter an existing email address.');
        return;
      }

      // Submit form if all validations pass
      feedbackForm.submit();

    } catch (error) {
      console.error('Error validating email:', error);
      alert('Unable to validate email at the moment. Please try again later.');
    }
  });
}
