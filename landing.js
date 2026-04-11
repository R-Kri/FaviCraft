
// Navbar scroll effect
const nav = document.getElementById('nav');
if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

// FAQ accordion — close others when one opens
document.querySelectorAll('.faq-item').forEach(item => {
    item.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        document.querySelectorAll('.faq-item.active').forEach(other => {
            if (other !== item) other.classList.remove('active');
        });
        item.classList.toggle('active', !isActive);
    });
});

// Smooth scroll for anchor links (offset for fixed navbar)
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
    });
});

// Staggered scroll-triggered fade-in animations
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        // Stagger siblings in the same grid/list container
        const siblings = Array.from(
            entry.target.parentElement.querySelectorAll('.fade-in:not(.visible)')
        );
        siblings.forEach((el, idx) => {
            setTimeout(() => el.classList.add('visible'), idx * 75);
        });
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
    });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
