// public/js/script.js
// Toggle icon navbar and other general functionality
const menuIcon = document.querySelector('#menu-icon');
const navbar = document.querySelector('.navbar');

// Menu icon click event
menuIcon.onclick = () => {
   menuIcon.classList.toggle('bx-x');
   navbar.classList.toggle('active');
}

// Scroll sections
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('header nav a');

window.onscroll = () => {
   const top = window.scrollY;

   sections.forEach(sec => {
       const offset = sec.offsetTop - 100;
       const height = sec.offsetHeight;
       const id = sec.getAttribute('id');

       // Active navbar links
       if (top >= offset && top < offset + height) {
           navLinks.forEach(link => {
               link.classList.remove('active');
               document.querySelector(`header nav a[href*='${id}']`)?.classList.add('active');
           });
           // Active sections for animation on scroll
           sec.classList.add('show-animate');
       } else {
           sec.classList.remove('show-animate');
       }
   });

   // Sticky header
   const header = document.querySelector('header');
   header.classList.toggle('sticky', top > 100);

   // Remove toggle icon and navbar when clicking navbar links (scroll)
   menuIcon.classList.remove('bx-x');
   navbar.classList.remove('active');
};

// public/js/slider.js
class Slider {
   constructor() {
       // Core elements
       this.slidesWrapper = document.querySelector('.slides-wrapper');
       this.slider = document.querySelector('.slider');
       this.slides = document.querySelectorAll('.slide');
       this.prevButton = document.querySelector('.prev');
       this.nextButton = document.querySelector('.next');
       this.dotsContainer = document.querySelector('.slider-dots');
       
       // Don't initialize if no slides or only one slide
       if (!this.slides.length || this.slides.length <= 1) return;
       
       // State
       this.currentSlide = 0;
       this.slideCount = this.slides.length;
       this.isTransitioning = false;
       this.touchStartX = 0;
       this.touchEndX = 0;
       
       // Configuration
       this.autoSlideDelay = 5000; // 5 seconds
       this.transitionDuration = 500; // 0.5 seconds
       
       this.init();
   }
   
   init() {
       // Add classes for initial state
       this.slidesWrapper.classList.add('flex', 'transition-transform', 'duration-500');
       this.slides[0].classList.add('active');
       
       // Create dots
       this.createDots();
       
       // Add event listeners
       this.addEventListeners();
       
       // Start auto sliding
       this.startAutoSlide();
   }
   
   createDots() {
       if (!this.dotsContainer) return;
       
       // Clear existing dots
       this.dotsContainer.innerHTML = '';
       
       this.slides.forEach((_, index) => {
           const dot = document.createElement('button');
           dot.classList.add('dot', 'w-3', 'h-3', 'rounded-full', 'bg-white/50', 'hover:bg-white', 'transition-colors');
           dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
           if (index === 0) dot.classList.add('active', 'bg-white');
           dot.addEventListener('click', () => this.goToSlide(index));
           this.dotsContainer.appendChild(dot);
       });
   }
   
   addEventListeners() {
       // Navigation buttons
       this.prevButton?.addEventListener('click', () => this.prevSlide());
       this.nextButton?.addEventListener('click', () => this.nextSlide());
       
       // Keyboard navigation
       document.addEventListener('keydown', (e) => {
           if (e.key === 'ArrowLeft') this.prevSlide();
           if (e.key === 'ArrowRight') this.nextSlide();
       });
       
       // Touch events
       this.slidesWrapper?.addEventListener('touchstart', (e) => {
           this.touchStartX = e.touches[0].clientX;
           this.stopAutoSlide();
       }, { passive: true });
       
       this.slidesWrapper?.addEventListener('touchmove', (e) => {
           this.touchEndX = e.touches[0].clientX;
           const diff = this.touchStartX - this.touchEndX;
           const offset = (diff / this.slidesWrapper.offsetWidth) * 100;
           this.slidesWrapper.style.transform = `translateX(calc(-${this.currentSlide * 100}% - ${offset}px))`;
       }, { passive: false });
       
       this.slidesWrapper?.addEventListener('touchend', () => {
           const diff = this.touchStartX - this.touchEndX;
           if (Math.abs(diff) > 50) { // Minimum swipe distance
               if (diff > 0) {
                   this.nextSlide();
               } else {
                   this.prevSlide();
               }
           } else {
               this.goToSlide(this.currentSlide);
           }
           this.startAutoSlide();
       });
       
       // Pause auto slide on hover
       this.slidesWrapper?.addEventListener('mouseenter', () => this.stopAutoSlide());
       this.slidesWrapper?.addEventListener('mouseleave', () => this.startAutoSlide());
       
       // Visibility change
       document.addEventListener('visibilitychange', () => {
           if (document.hidden) {
               this.stopAutoSlide();
           } else {
               this.startAutoSlide();
           }
       });
   }
   
   updateSlider() {
       if (this.isTransitioning) return;
       
       this.isTransitioning = true;
       this.slidesWrapper.style.transform = `translateX(-${this.currentSlide * 100}%)`;
       
       // Update dots
       const dots = document.querySelectorAll('.dot');
       dots.forEach((dot, index) => {
           dot.classList.toggle('active', index === this.currentSlide);
           dot.classList.toggle('bg-white', index === this.currentSlide);
       });
       
       // Update slides
       this.slides.forEach((slide, index) => {
           slide.classList.toggle('active', index === this.currentSlide);
       });
       
       // Reset transition lock
       setTimeout(() => {
           this.isTransitioning = false;
       }, this.transitionDuration);
   }
   
   nextSlide() {
       if (this.isTransitioning) return;
       this.currentSlide = (this.currentSlide + 1) % this.slideCount;
       this.updateSlider();
   }
   
   prevSlide() {
       if (this.isTransitioning) return;
       this.currentSlide = (this.currentSlide - 1 + this.slideCount) % this.slideCount;
       this.updateSlider();
   }
   
   goToSlide(index) {
       if (this.isTransitioning || index === this.currentSlide) return;
       this.currentSlide = index;
       this.updateSlider();
   }
   
   startAutoSlide() {
       if (this.autoSlideInterval) return;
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
   new Slider();
});