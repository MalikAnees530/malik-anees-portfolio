// Smooth scroll for nav links
document.querySelectorAll('nav ul li a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const targetId = link.getAttribute('href').substring(1);
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 58,
        behavior: 'smooth'
      });
      document.querySelectorAll('nav ul li a').forEach(a => a.classList.remove('active'));
      link.classList.add('active');
      // Close mobile menu if open
      document.querySelector('nav ul').classList.remove('active');
      document.querySelector('.hamburger').textContent = '☰';
    }
  });
});

// Hamburger menu toggle
document.querySelector('.hamburger').addEventListener('click', () => {
  const navUl = document.querySelector('nav ul');
  navUl.classList.toggle('active');
  const hamburger = document.querySelector('.hamburger');
  hamburger.textContent = navUl.classList.contains('active') ? '✕' : '☰';
});

// Localhost form submission redirect for testing
const feedbackForm = document.querySelector('form[name="feedback"]');
if (feedbackForm) {
  feedbackForm.addEventListener('submit', function (e) {
    if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
      e.preventDefault(); // Prevent real submission on localhost
      window.location.href = '/thank-you.html'; // Simulate Netlify redirect
    }
  });
}
