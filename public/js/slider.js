class Slider {
    constructor() {
        // Core elements
        this.slidesWrapper = document.querySelector('.slides-wrapper');
        this.slides = document.querySelectorAll('.slide');
        this.prevButton = document.querySelector('.prev');
        this.nextButton = document.querySelector('.next');
        this.dots = document.querySelectorAll('.dot');
        
        // State
        this.currentSlide = 0;
        this.slideCount = this.slides.length;
        this.isTransitioning = false;
        
        // Configuration
        this.autoSlideDelay = 5000; // 5 seconds
        this.transitionDuration = 500; // 0.5 seconds
        
        if (this.slideCount > 0) {
            this.init();
        }
    }
    
    init() {
        // Set initial active slide
        this.showSlide(0);
        
        // Add event listeners
        this.addEventListeners();
        
        // Preload images
        this.preloadImages();
        
        // Start auto sliding if more than one slide
        if (this.slideCount > 1) {
            this.startAutoSlide();
        }
    }
    
    addEventListeners() {
        // Navigation buttons
        if (this.prevButton) {
            this.prevButton.addEventListener('click', () => this.prevSlide());
        }
        if (this.nextButton) {
            this.nextButton.addEventListener('click', () => this.nextSlide());
        }
        
        // Dots navigation
        this.dots.forEach((dot, index) => {
            dot.addEventListener('click', () => this.goToSlide(index));
        });
        
        // Pause auto slide on hover
        this.slidesWrapper.addEventListener('mouseenter', () => this.stopAutoSlide());
        this.slidesWrapper.addEventListener('mouseleave', () => this.startAutoSlide());
    }
    
    showSlide(index) {
        if (this.isTransitioning) return;
        this.isTransitioning = true;

        // Remove active classes
        this.slides.forEach(slide => slide.classList.remove('active'));
        this.dots.forEach(dot => {
            dot.classList.remove('active');
            dot.classList.remove('bg-white');
        });
        
        // Add active classes
        this.slides[index].classList.add('active');
        this.dots[index].classList.add('active', 'bg-white');
        
        // Reset transition lock
        setTimeout(() => {
            this.isTransitioning = false;
        }, this.transitionDuration);
    }
    
    nextSlide() {
        this.currentSlide = (this.currentSlide + 1) % this.slideCount;
        this.showSlide(this.currentSlide);
    }
    
    prevSlide() {
        this.currentSlide = (this.currentSlide - 1 + this.slideCount) % this.slideCount;
        this.showSlide(this.currentSlide);
    }
    
    goToSlide(index) {
        if (index === this.currentSlide || index >= this.slideCount) return;
        this.currentSlide = index;
        this.showSlide(this.currentSlide);
    }
    
    preloadImages() {
        this.slides.forEach(slide => {
            const img = slide.querySelector('img');
            if (img) {
                const tempImg = new Image();
                tempImg.src = img.src;
                tempImg.onerror = () => {
                    img.src = '/Images/BlogImages/default-cover.png';
                };
            }
        });
    }
    
    startAutoSlide() {
        if (this.autoSlideInterval || this.slideCount <= 1) return;
        this.autoSlideInterval = setInterval(() => this.nextSlide(), this.autoSlideDelay);
    }
    
    stopAutoSlide() {
        if (this.autoSlideInterval) {
            clearInterval(this.autoSlideInterval);
            this.autoSlideInterval = null;
        }
    }
}

// Initialize slider when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const slider = new Slider();
});