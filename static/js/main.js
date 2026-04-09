/* ═══════════════════════════════════════════════════
   OBAS CINEMA — Main JavaScript
   ═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', function () {

    // ─── Initialize Lucide Icons ───────────────────
    lucide.createIcons();

    // ─── Preloader ─────────────────────────────────
    const preloader = document.getElementById('preloader');
    const preloaderBar = document.getElementById('preloader-bar');

    if (preloader && preloaderBar) {
        setTimeout(() => {
            preloaderBar.style.width = '100%';
        }, 100);

        setTimeout(() => {
            preloader.classList.add('loaded');
            document.body.style.overflow = '';
        }, 2000);

        document.body.style.overflow = 'hidden';
    }

    // ─── Navbar Scroll Effect ──────────────────────
    const navbar = document.getElementById('navbar');
    let lastScrollY = 0;

    function handleNavbarScroll() {
        const currentScrollY = window.scrollY;

        if (currentScrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        lastScrollY = currentScrollY;
    }

    window.addEventListener('scroll', handleNavbarScroll, { passive: true });

    // ─── Mobile Menu ───────────────────────────────
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIconOpen = document.getElementById('menu-icon-open');
    const menuIconClose = document.getElementById('menu-icon-close');
    let mobileMenuOpen = false;

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function () {
            mobileMenuOpen = !mobileMenuOpen;

            if (mobileMenuOpen) {
                mobileMenu.classList.add('open');
                mobileMenu.classList.remove('hidden');
                menuIconOpen.classList.add('hidden');
                menuIconClose.classList.remove('hidden');
            } else {
                mobileMenu.classList.remove('open');
                menuIconOpen.classList.remove('hidden');
                menuIconClose.classList.add('hidden');
                setTimeout(() => {
                    if (!mobileMenuOpen) {
                        mobileMenu.classList.add('hidden');
                    }
                }, 400);
            }
        });

        // Close mobile menu when clicking a link
        const mobileLinks = mobileMenu.querySelectorAll('.mobile-nav-link, a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', function () {
                mobileMenuOpen = false;
                mobileMenu.classList.remove('open');
                menuIconOpen.classList.remove('hidden');
                menuIconClose.classList.add('hidden');
                setTimeout(() => {
                    mobileMenu.classList.add('hidden');
                }, 400);
            });
        });
    }

    // ─── Active Nav Link on Scroll ─────────────────
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function highlightNavOnScroll() {
        const scrollY = window.scrollY + 150;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                navLinks.forEach(link => {
                    link.classList.remove('text-obas-gold');
                    link.classList.add('text-obas-text-light');
                    if (link.getAttribute('href') === '#' + sectionId) {
                        link.classList.add('text-obas-gold');
                        link.classList.remove('text-obas-text-light');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', highlightNavOnScroll, { passive: true });

    // ─── Scroll Reveal ─────────────────────────────
    const scrollRevealElements = document.querySelectorAll('.scroll-reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    scrollRevealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // ─── Counter Animation ─────────────────────────
    const counters = document.querySelectorAll('.counter');

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                const duration = 2000;
                const startTime = performance.now();

                function updateCounter(currentTime) {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(elapsed / duration, 1);

                    // Ease out cubic
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = Math.round(eased * target);

                    counter.textContent = current + '+';

                    if (progress < 1) {
                        requestAnimationFrame(updateCounter);
                    }
                }

                requestAnimationFrame(updateCounter);
                counterObserver.unobserve(counter);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => {
        counterObserver.observe(counter);
    });

    // ─── Parallax Effect on Hero ───────────────────
    const parallaxBg = document.querySelector('.parallax-bg');

    if (parallaxBg) {
        window.addEventListener('scroll', function () {
            const scrolled = window.scrollY;
            if (scrolled < window.innerHeight) {
                parallaxBg.style.transform = 'translateY(' + scrolled * 0.4 + 'px)';
            }
        }, { passive: true });
    }

    // ─── Portfolio Filter ──────────────────────────
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll('.portfolio-item');
    const portfolioGrid = document.getElementById('portfolio-grid');
    const portfolioEmpty = document.getElementById('portfolio-empty');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const filter = this.getAttribute('data-filter');

            // Update active button
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            let visibleCount = 0;

            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category');

                if (filter === 'all' || category === filter) {
                    item.classList.remove('hidden-item');
                    item.classList.add('show-item');
                    item.style.display = '';
                    visibleCount++;
                } else {
                    item.classList.add('hidden-item');
                    item.classList.remove('show-item');
                    setTimeout(() => {
                        if (item.classList.contains('hidden-item')) {
                            item.style.display = 'none';
                        }
                    }, 500);
                }
            });

            // Show/hide empty state
            if (portfolioEmpty) {
                if (visibleCount === 0) {
                    portfolioEmpty.classList.remove('hidden');
                } else {
                    portfolioEmpty.classList.add('hidden');
                }
            }
        });
    });

    // ─── Contact Form ──────────────────────────────
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Disable button & show loading
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<svg class="animate-spin w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path></svg> Sending...';

            const formData = new FormData(contactForm);

            fetch('/contact', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showToast('success', 'Sent Successfully!', data.message);
                    contactForm.reset();
                } else {
                    showToast('error', 'Error', data.message);
                }
            })
            .catch(error => {
                showToast('error', 'Connection Error', 'Please check your internet connection and try again.');
            })
            .finally(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i data-lucide="send" class="w-4 h-4"></i> Send Booking Request';
                lucide.createIcons();
            });
        });
    }

});

// ─── Portfolio Modal ───────────────────────────────
function openPortfolioModal(id, title, description, category, thumbnail, videoUrl) {
    const modal = document.getElementById('portfolio-modal');
    const modalContent = document.getElementById('modal-content');
    const modalImage = document.getElementById('modal-image');
    const modalTitle = document.getElementById('modal-title');
    const modalDescription = document.getElementById('modal-description');
    const modalCategory = document.getElementById('modal-category');
    const modalVideoLink = document.getElementById('modal-video-link');

    modalImage.src = thumbnail;
    modalImage.alt = title;
    modalTitle.textContent = title;
    modalDescription.textContent = description;
    modalCategory.textContent = category;

    if (videoUrl && videoUrl !== '' && videoUrl !== '#') {
        modalVideoLink.href = videoUrl;
        modalVideoLink.classList.remove('hidden');
    } else {
        modalVideoLink.classList.add('hidden');
    }

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Trigger animation
    requestAnimationFrame(() => {
        modalContent.style.transform = 'scale(1)';
        modalContent.style.opacity = '1';
    });
}

function closePortfolioModal() {
    const modal = document.getElementById('portfolio-modal');
    const modalContent = document.getElementById('modal-content');

    modalContent.style.transform = 'scale(0.95)';
    modalContent.style.opacity = '0';

    setTimeout(() => {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }, 300);
}

// Close modal on Escape key
document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        closePortfolioModal();
    }
});

// ─── Toast Notification ───────────────────────────
let toastTimeout;

function showToast(type, title, message) {
    const toast = document.getElementById('toast');
    const toastInner = document.getElementById('toast-inner');
    const toastIcon = document.getElementById('toast-icon');
    const toastTitle = document.getElementById('toast-title');
    const toastMessage = document.getElementById('toast-message');

    // Clear existing timeout
    if (toastTimeout) clearTimeout(toastTimeout);

    // Reset
    toast.classList.remove('show');

    // Set content
    toastTitle.textContent = title;
    toastMessage.textContent = message;

    if (type === 'success') {
        toastInner.className = 'flex items-start gap-3 px-5 py-4 rounded-xl shadow-2xl border max-w-sm bg-emerald-900/90 border-emerald-700 text-emerald-100 backdrop-blur-xl';
        toastIcon.className = 'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-emerald-500/20';
        toastIcon.innerHTML = '<svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>';
    } else {
        toastInner.className = 'flex items-start gap-3 px-5 py-4 rounded-xl shadow-2xl border max-w-sm bg-red-900/90 border-red-700 text-red-100 backdrop-blur-xl';
        toastIcon.className = 'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-red-500/20';
        toastIcon.innerHTML = '<svg class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>';
    }

    // Show
    requestAnimationFrame(() => {
        toast.classList.add('show');
    });

    // Auto-hide after 6 seconds
    toastTimeout = setTimeout(() => {
        hideToast();
    }, 6000);
}

function hideToast() {
    const toast = document.getElementById('toast');
    toast.classList.remove('show');
}