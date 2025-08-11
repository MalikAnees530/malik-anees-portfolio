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
    e.preventDefault(); // prevent immediate submission

    const emailInput = document.getElementById('email').value.trim();
    const feedbackText = document.getElementById('feedback').value.trim(); // <-- assuming textarea has id="feedback"
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Step 0: Feedback required check
    if (!feedbackText) {
      alert('Please enter your feedback before submitting.');
      return;
    }

    // Step 1: Basic email format validation
    if (!emailPattern.test(emailInput)) {
      alert('Please enter a valid email address format.');
      return;
    }

    try {
      // Step 2: Abstract API verification
      const apiKey = 'a2a99b2d6a0f479dbbcd8c8b257590a0'; // Replace with your actual API key
      const response = await fetch(`https://emailvalidation.abstractapi.com/v1/?api_key=${apiKey}&email=${encodeURIComponent(emailInput)}`);
      const data = await response.json();

      if (!data.is_valid_format.value || !data.is_smtp_valid.value) {
        alert('Please enter an existing email address.');
        return;
      }

      // Step 3: If all checks pass, submit the form
      feedbackForm.submit();

    } catch (error) {
      console.error('Error validating email:', error);
      alert('Unable to validate email at the moment. Please try again later.');
    }
  });
}
