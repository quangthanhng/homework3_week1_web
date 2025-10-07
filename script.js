// ===========================
// Configuration & Constants
// ===========================
const CONFIG = {
    campStartDate: new Date('2025-01-15T09:00:00'),
    animationDelay: 100,
    scrollOffset: 80,
    debounceDelay: 250
};

// ===========================
// Utility Functions
// ===========================
const Utils = {
    // Debounce function to limit function calls
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Throttle function for scroll events
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    // Validate email format
    isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    },

    // Validate phone number (Vietnamese format)
    isValidPhone(phone) {
        const regex = /^(0|\+84)[0-9]{9,10}$/;
        return regex.test(phone.replace(/\s/g, ''));
    },

    // Format number with leading zero
    formatNumber(num) {
        return num < 10 ? '0' + num : num;
    },

    // Smooth scroll to element
    smoothScroll(target, offset = CONFIG.scrollOffset) {
        const element = document.querySelector(target);
        if (element) {
            const elementPosition = element.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }
};

// ===========================
// Theme Management
// ===========================
const ThemeManager = {
    init() {
        this.toggleButton = document.getElementById('themeToggle');
        this.body = document.body;
        this.icon = this.toggleButton.querySelector('i');

        this.loadTheme();
        this.setupEventListeners();
    },

    setupEventListeners() {
        this.toggleButton.addEventListener('click', () => this.toggleTheme());
    },

    toggleTheme() {
        this.body.classList.toggle('dark-mode');
        this.saveTheme();
        this.updateIcon();
    },

    loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            this.body.classList.add('dark-mode');
            this.icon.classList.replace('fa-sun', 'fa-moon');
        }
    },

    saveTheme() {
        const isDark = this.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    },

    updateIcon() {
        if (this.body.classList.contains('dark-mode')) {
            this.icon.classList.replace('fa-sun', 'fa-moon');
        } else {
            this.icon.classList.replace('fa-moon', 'fa-sun');
        }
    }
};

// ===========================
// Navigation Functionality
// ===========================
const Navigation = {
    init() {
        this.navbar = document.getElementById('navbar');
        this.navToggle = document.getElementById('navToggle');
        this.navMenu = document.getElementById('navMenu');
        this.navLinks = document.querySelectorAll('.nav-link');

        this.setupEventListeners();
        this.setupScrollSpy();
    },

    setupEventListeners() {
        // Mobile menu toggle
        this.navToggle.addEventListener('click', () => this.toggleMobileMenu());

        // Close menu when clicking on links
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                if (link.getAttribute('href').startsWith('#')) {
                    e.preventDefault();
                    const target = link.getAttribute('href');
                    Utils.smoothScroll(target);
                    this.closeMobileMenu();
                }
            });
        });

        // Navbar scroll effect
        window.addEventListener('scroll', Utils.throttle(() => {
            this.handleScroll();
        }, 100));
    },

    toggleMobileMenu() {
        this.navMenu.classList.toggle('active');
        this.navToggle.classList.toggle('active');
    },

    closeMobileMenu() {
        this.navMenu.classList.remove('active');
        this.navToggle.classList.remove('active');
    },

    handleScroll() {
        if (window.scrollY > 100) {
            this.navbar.classList.add('scrolled');
        } else {
            this.navbar.classList.remove('scrolled');
        }
    },

    setupScrollSpy() {
        const sections = document.querySelectorAll('section[id]');
        
        window.addEventListener('scroll', Utils.throttle(() => {
            let current = '';
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                
                if (window.pageYOffset >= (sectionTop - CONFIG.scrollOffset)) {
                    current = section.getAttribute('id');
                }
            });

            this.navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        }, 100));
    }
};

// ===========================
// Countdown Timer
// ===========================
const CountdownTimer = {
    init() {
        this.daysElement = document.getElementById('days');
        this.hoursElement = document.getElementById('hours');
        this.minutesElement = document.getElementById('minutes');
        this.secondsElement = document.getElementById('seconds');

        this.startCountdown();
    },

    startCountdown() {
        this.updateCountdown();
        setInterval(() => this.updateCountdown(), 1000);
    },

    updateCountdown() {
        const now = new Date().getTime();
        const distance = CONFIG.campStartDate.getTime() - now;

        if (distance < 0) {
            this.displayExpired();
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        this.daysElement.textContent = Utils.formatNumber(days);
        this.hoursElement.textContent = Utils.formatNumber(hours);
        this.minutesElement.textContent = Utils.formatNumber(minutes);
        this.secondsElement.textContent = Utils.formatNumber(seconds);
    },

    displayExpired() {
        this.daysElement.textContent = '00';
        this.hoursElement.textContent = '00';
        this.minutesElement.textContent = '00';
        this.secondsElement.textContent = '00';
    }
};

// ===========================
// Form Validation & Submission
// ===========================
const FormHandler = {
    init() {
        this.registrationForm = document.getElementById('registrationForm');
        this.newsletterForm = document.getElementById('newsletterForm');

        if (this.registrationForm) {
            this.setupRegistrationForm();
        }

        if (this.newsletterForm) {
            this.setupNewsletterForm();
        }
    },

    setupRegistrationForm() {
        this.registrationForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegistrationSubmit();
        });

        // Real-time validation
        const inputs = this.registrationForm.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => {
                if (input.parentElement.closest('.form-group').classList.contains('error')) {
                    this.validateField(input);
                }
            });
        });
    },

    validateField(field) {
        const formGroup = field.closest('.form-group');
        const errorMessage = formGroup.querySelector('.error-message');
        let isValid = true;
        let message = '';

        // Check if field is required and empty
        if (field.hasAttribute('required') && !field.value.trim()) {
            isValid = false;
            message = 'Trường này là bắt buộc';
        }

        // Email validation
        if (field.type === 'email' && field.value.trim()) {
            if (!Utils.isValidEmail(field.value)) {
                isValid = false;
                message = 'Email không hợp lệ';
            }
        }

        // Phone validation
        if (field.type === 'tel' && field.value.trim()) {
            if (!Utils.isValidPhone(field.value)) {
                isValid = false;
                message = 'Số điện thoại không hợp lệ';
            }
        }

        // Checkbox validation
        if (field.type === 'checkbox' && field.hasAttribute('required')) {
            if (!field.checked) {
                isValid = false;
                message = 'Bạn phải đồng ý với điều khoản';
            }
        }

        // Update UI
        if (isValid) {
            formGroup.classList.remove('error');
            if (errorMessage) errorMessage.textContent = '';
        } else {
            formGroup.classList.add('error');
            if (errorMessage) errorMessage.textContent = message;
        }

        return isValid;
    },

    validateForm(form) {
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });

        return isValid;
    },

    handleRegistrationSubmit() {
        if (!this.validateForm(this.registrationForm)) {
            this.showNotification('Vui lòng kiểm tra lại thông tin', 'error');
            return;
        }

        const submitButton = this.registrationForm.querySelector('.btn-submit');
        submitButton.classList.add('loading');
        submitButton.disabled = true;

        // Collect form data
        const formData = new FormData(this.registrationForm);
        const data = Object.fromEntries(formData.entries());

        // Simulate API call
        setTimeout(() => {
            console.log('Registration data:', data);
            
            submitButton.classList.remove('loading');
            submitButton.disabled = false;
            
            this.registrationForm.reset();
            this.showSuccessModal();
            
            // Send confirmation email (simulated)
            this.sendConfirmationEmail(data.email);
        }, 2000);
    },

    setupNewsletterForm() {
        this.newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = this.newsletterForm.querySelector('input[type="email"]').value;

            if (!Utils.isValidEmail(email)) {
                this.showNotification('Email không hợp lệ', 'error');
                return;
            }

            // Simulate subscription
            setTimeout(() => {
                this.showNotification('Đăng ký nhận tin thành công!', 'success');
                this.newsletterForm.reset();
            }, 1000);
        });
    },

    sendConfirmationEmail(email) {
        // Simulate sending confirmation email
        console.log(`Confirmation email sent to: ${email}`);
        
        // In a real application, this would make an API call to send email
        // Example:
        // fetch('/api/send-confirmation', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ email })
        // });
    },

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            padding: 1rem 2rem;
            background: ${type === 'success' ? '#50C878' : '#FF6B6B'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            z-index: 9999;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },

    showSuccessModal() {
        const modal = document.getElementById('successModal');
        modal.classList.add('active');
    }
};

// ===========================
// Modal Functionality
// ===========================
const Modal = {
    init() {
        this.modal = document.getElementById('successModal');
        
        // Close modal when clicking outside
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.close();
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.classList.contains('active')) {
                this.close();
            }
        });
    },

    close() {
        this.modal.classList.remove('active');
    }
};

// Global function for modal close button
window.closeModal = function() {
    Modal.close();
};

// ===========================
// Gallery Functionality
// ===========================
const Gallery = {
    init() {
        this.items = document.querySelectorAll('.gallery-item');
        this.setupEventListeners();
    },

    setupEventListeners() {
        this.items.forEach(item => {
            item.addEventListener('click', () => this.openLightbox(item));
        });
    },

    openLightbox(item) {
        const img = item.querySelector('img');
        const lightbox = document.createElement('div');
        lightbox.className = 'lightbox';
        lightbox.innerHTML = `
            <div class="lightbox-content">
                <span class="lightbox-close">&times;</span>
                <img src="${img.src}" alt="${img.alt}">
            </div>
        `;

        lightbox.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 9999;
            animation: fadeIn 0.3s ease;
        `;

        const content = lightbox.querySelector('.lightbox-content');
        content.style.cssText = `
            position: relative;
            max-width: 90%;
            max-height: 90%;
        `;

        const close = lightbox.querySelector('.lightbox-close');
        close.style.cssText = `
            position: absolute;
            top: -40px;
            right: 0;
            color: white;
            font-size: 40px;
            cursor: pointer;
            transition: opacity 0.3s;
        `;

        const lightboxImg = lightbox.querySelector('img');
        lightboxImg.style.cssText = `
            max-width: 100%;
            max-height: 80vh;
            border-radius: 10px;
        `;

        document.body.appendChild(lightbox);

        // Close lightbox
        close.addEventListener('click', () => {
            lightbox.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => lightbox.remove(), 300);
        });

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                lightbox.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => lightbox.remove(), 300);
            }
        });
    }
};

// ===========================
// Back to Top Button
// ===========================
const BackToTop = {
    init() {
        this.button = document.getElementById('backToTop');
        
        if (!this.button) return;

        window.addEventListener('scroll', Utils.throttle(() => {
            if (window.pageYOffset > 300) {
                this.button.classList.add('visible');
            } else {
                this.button.classList.remove('visible');
            }
        }, 100));

        this.button.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
};

// ===========================
// Scroll Animations
// ===========================
const ScrollAnimations = {
    init() {
        this.observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };

        this.observer = new IntersectionObserver(
            (entries) => this.handleIntersection(entries),
            this.observerOptions
        );

        this.observeElements();
    },

    observeElements() {
        const elements = document.querySelectorAll(
            '.feature-item, .timeline-item, .gallery-item, .contact-item'
        );

        elements.forEach(element => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(30px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            this.observer.observe(element);
        });
    },

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    this.observer.unobserve(entry.target);
                }, CONFIG.animationDelay);
            }
        });
    }
};

// ===========================
// Social Media Sharing
// ===========================
const SocialShare = {
    init() {
        this.baseUrl = window.location.href.split('#')[0];
        this.title = 'IS Training Camp 2025';
        this.description = 'Tham gia trải nghiệm đào tạo công nghệ thông tin chuyên nghiệp!';
    },

    shareOnFacebook() {
        const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(this.baseUrl)}`;
        this.openPopup(url);
    },

    shareOnTwitter() {
        const url = `https://twitter.com/intent/tweet?url=${encodeURIComponent(this.baseUrl)}&text=${encodeURIComponent(this.title + ' - ' + this.description)}`;
        this.openPopup(url);
    },

    openPopup(url) {
        const width = 600;
        const height = 400;
        const left = (window.innerWidth - width) / 2;
        const top = (window.innerHeight - height) / 2;
        
        window.open(
            url,
            'share',
            `width=${width},height=${height},left=${left},top=${top},toolbar=0,status=0`
        );
    }
};

// Global share functions
window.shareOnFacebook = function() {
    SocialShare.shareOnFacebook();
};

window.shareOnTwitter = function() {
    SocialShare.shareOnTwitter();
};

// ===========================
// Performance Optimization
// ===========================
const Performance = {
    init() {
        // Lazy load images
        this.lazyLoadImages();
        
        // Preload critical resources
        this.preloadResources();
    },

    lazyLoadImages() {
        const images = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    observer.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    },

    preloadResources() {
        // Preload critical fonts and images
        const criticalResources = [
            'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap',
            'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap'
        ];

        criticalResources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'style';
            link.href = resource;
            document.head.appendChild(link);
        });
    }
};

// ===========================
// Analytics & Tracking (Optional)
// ===========================
const Analytics = {
    init() {
        this.trackPageView();
        this.trackEvents();
    },

    trackPageView() {
        // Track page view (integrate with your analytics service)
        console.log('Page view tracked:', window.location.pathname);
    },

    trackEvents() {
        // Track button clicks
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = e.target.textContent || e.target.closest('.btn').textContent;
                this.trackEvent('Button Click', action.trim());
            });
        });

        // Track form submissions
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', () => {
                this.trackEvent('Form Submission', form.id || 'unknown');
            });
        });
    },

    trackEvent(category, action, label = null, value = null) {
        // Send event to analytics service
        console.log('Event tracked:', { category, action, label, value });
        
        // Example: Google Analytics
        // if (typeof gtag !== 'undefined') {
        //     gtag('event', action, {
        //         'event_category': category,
        //         'event_label': label,
        //         'value': value
        //     });
        // }
    }
};

// ===========================
// Cookie Consent (Optional)
// ===========================
const CookieConsent = {
    init() {
        if (!this.hasConsent()) {
            this.showBanner();
        }
    },

    hasConsent() {
        return localStorage.getItem('cookieConsent') === 'true';
    },

    showBanner() {
        const banner = document.createElement('div');
        banner.className = 'cookie-banner';
        banner.innerHTML = `
            <div class="cookie-content">
                <p>Chúng tôi sử dụng cookie để cải thiện trải nghiệm của bạn. Bằng cách tiếp tục sử dụng trang web, bạn đồng ý với việc sử dụng cookie của chúng tôi.</p>
                <div class="cookie-buttons">
                    <button class="btn btn-primary btn-accept">Chấp nhận</button>
                    <button class="btn btn-secondary btn-decline">Từ chối</button>
                </div>
            </div>
        `;

        banner.style.cssText = `
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            background: rgba(44, 62, 80, 0.95);
            color: white;
            padding: 1.5rem;
            z-index: 9998;
            animation: slideUp 0.3s ease;
        `;

        document.body.appendChild(banner);

        // Event listeners
        banner.querySelector('.btn-accept').addEventListener('click', () => {
            this.acceptCookies();
            banner.remove();
        });

        banner.querySelector('.btn-decline').addEventListener('click', () => {
            banner.remove();
        });
    },

    acceptCookies() {
        localStorage.setItem('cookieConsent', 'true');
        console.log('Cookies accepted');
    }
};

// ===========================
// Error Handling
// ===========================
window.addEventListener('error', (e) => {
    console.error('Global error:', e.error);
    // You can send errors to a logging service here
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('Unhandled promise rejection:', e.reason);
    // You can send errors to a logging service here
});

// ===========================
// Page Visibility API
// ===========================
const PageVisibility = {
    init() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                console.log('Page is hidden');
                // Pause animations, stop timers, etc.
            } else {
                console.log('Page is visible');
                // Resume animations, start timers, etc.
            }
        });
    }
};

// ===========================
// Service Worker (Optional for PWA)
// ===========================
const ServiceWorkerManager = {
    init() {
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                // Uncomment to register service worker
                // navigator.serviceWorker.register('/sw.js')
                //     .then(registration => {
                //         console.log('Service Worker registered:', registration);
                //     })
                //     .catch(error => {
                //         console.log('Service Worker registration failed:', error);
                //     });
            });
        }
    }
};

// ===========================
// Accessibility Features
// ===========================
const Accessibility = {
    init() {
        this.setupKeyboardNavigation();
        this.setupSkipLinks();
    },

    setupKeyboardNavigation() {
        // Add keyboard navigation for custom components
        document.querySelectorAll('.gallery-item').forEach(item => {
            item.setAttribute('tabindex', '0');
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    item.click();
                }
            });
        });
    },

    setupSkipLinks() {
        // Add skip to main content link for screen readers
        const skipLink = document.createElement('a');
        skipLink.href = '#home';
        skipLink.className = 'sr-only';
        skipLink.textContent = 'Skip to main content';
        skipLink.style.cssText = `
            position: absolute;
            top: -40px;
            left: 0;
            background: var(--primary-color);
            color: white;
            padding: 8px;
            z-index: 10000;
        `;
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '0';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });

        document.body.insertBefore(skipLink, document.body.firstChild);
    }
};

// ===========================
// Development Helpers
// ===========================
const DevTools = {
    init() {
        if (this.isDevelopment()) {
            this.enableDebugMode();
        }
    },

    isDevelopment() {
        return window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1';
    },

    enableDebugMode() {
        console.log('%c🚀 Development Mode Enabled', 'color: #4A90E2; font-size: 16px; font-weight: bold;');
        console.log('%cIS Training Camp Website', 'color: #50C878; font-size: 14px;');
        
        // Add development helpers
        window.debugApp = {
            config: CONFIG,
            navigation: Navigation,
            countdown: CountdownTimer,
            form: FormHandler,
            theme: ThemeManager,
            version: '1.0.0'
        };

        console.log('Debug tools available via window.debugApp');
    }
};

// ===========================
// Initialize Application
// ===========================
class App {
    constructor() {
        this.modules = [
            ThemeManager,
            Navigation,
            CountdownTimer,
            FormHandler,
            Modal,
            Gallery,
            BackToTop,
            ScrollAnimations,
            SocialShare,
            Performance,
            Analytics,
            PageVisibility,
            Accessibility,
            DevTools
        ];
    }

    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.start());
        } else {
            this.start();
        }
    }

    start() {
        console.log('🎉 Initializing IS Training Camp Website...');

        // Initialize all modules
        this.modules.forEach(module => {
            try {
                if (module.init && typeof module.init === 'function') {
                    module.init();
                }
            } catch (error) {
                console.error(`Error initializing ${module.constructor.name}:`, error);
            }
        });

        // Optional: Show cookie consent
        // CookieConsent.init();

        // Optional: Register service worker
        // ServiceWorkerManager.init();

        console.log('✅ Website initialized successfully!');
        
        // Dispatch custom event
        window.dispatchEvent(new CustomEvent('appReady'));
    }
}

// ===========================
// Start the Application
// ===========================
const app = new App();
app.init();

// ===========================
// Export for testing (optional)
// ===========================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Utils,
        ThemeManager,
        Navigation,
        CountdownTimer,
        FormHandler,
        Modal,
        Gallery,
        BackToTop,
        ScrollAnimations,
        SocialShare,
        Analytics
    };
}