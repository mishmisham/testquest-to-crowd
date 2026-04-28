
class SliderComponent {

    constructor(params) {

        this.params = params;

        this.leftArrow = `<svg class="icon-chevron-left" viewBox="0 0 12 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9.87572 18.3373L1.41419 9.87574L9.87572 1.41421" stroke="white" stroke-width="2" stroke-linecap="square"/>
        </svg>`;

        this.rightArrow = `<svg class="icon-chevron-right" viewBox="0 0 12 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1.41419 1.41421L9.87573 9.87575L1.41419 18.3373" stroke="white" stroke-width="2" stroke-linecap="square"/>
        </svg>`;

        this.refreshDisplayValues();
    }

    refreshDisplayValues() {
        this.reset();
        this.init();
    }

    checkForDisabled() {

        const {
            wrapContainer,
            disableOnWidth
        } = this.params;

        const wrapperRects = wrapContainer.getBoundingClientRect();
        const isCurrentlyDisabled = disableOnWidth && wrapperRects.width > disableOnWidth;

        return isCurrentlyDisabled;
    }

    reset() {

        const {
            wrapContainer,
            controlsContainer,
            collectByDataSlide
        } = this.params;

        this.pauseAutoSlide();

        const isCurrentlyDisabled = this.checkForDisabled();

        controlsContainer.innerHTML = '';

        if (isCurrentlyDisabled) {

            controlsContainer.style.display = 'none'; 

        } else {

            controlsContainer.style.display = 'flex';
        }

        if (collectByDataSlide) {
            const createdSlides = wrapContainer.querySelectorAll('.slider-slide');

            for (const slide of createdSlides) {
                wrapContainer.removeChild(slide);
            }
        }

        if (!isCurrentlyDisabled && collectByDataSlide)  {
            const originalSlides = wrapContainer.querySelectorAll('[data-slide]');

            for (const contentContainer of originalSlides) {
                contentContainer.classList.remove('slider-original-data-hidden');
            }
        }
        
        this.slides = [];

        this.slidesPerScreen = 1;

        this.currentSlide = 0;

        this.arrowLeftButton = null;
        this.arrowRightButton = null;
       
        this.counterContainer = null;

        this.valueContainer = null;
        this.countContainer = null;
        this.counterContainerDivider = null;

        this.clickPoints = [];

        this.loopInterval = null;
    }

    init() {

        const {
            autoSlide = false,
            autoslideTimeout = 1000,
            appendContainerID, // ID to wrap
            controlsAppendTargetID, // ID to add controls
            controlsMode = 'counter', // counter | points
            disableOnWidth = 0, // if > 0 && appendContainerWidth > disableOnWidth remove slider
            collectByDataSlide = false,
            wrapContainer,
            controlsContainer,
        } = this.params;

        if (this.checkForDisabled()) {
            this.reset();
            return;
        }

        this.initSlides();

        this.calcSlidesPerScreen();

        this.createButtons();
       
        this.targetSlide(0);

        this.runAutoslide();
    }

    runAutoslide() {
        const {
            autoSlide,
            autoslideTimeout,
        } = this.params;

        if (!autoSlide) {
            return;
        }

        if ( this.loopInterval ) {
            clearInterval( this.loopInterval );
        }

        this.loopInterval = setInterval(()=>{
            this.loopMoveSlide();
        }, autoslideTimeout);
    }

    pauseAutoSlide() {
        if (!this.loopInterval) {
            return;
        }

        clearInterval( this.loopInterval );
    }

    initArrowButtons() {
        this.arrowLeftButton = document.createElement('button');
        this.arrowRightButton = document.createElement('button');

        this.arrowLeftButton.classList.add('slider-controls_button');
        this.arrowLeftButton.classList.add('slider-controls_button--left');

        this.arrowRightButton.classList.add('slider-controls_button');
        this.arrowRightButton.classList.add('slider-controls_button--right');

        this.arrowLeftButton.innerHTML = this.leftArrow;
        this.arrowRightButton.innerHTML = this.rightArrow;

        this.arrowLeftButton.addEventListener('click', e=>this.prevSlide());
        this.arrowRightButton.addEventListener('click', e=>this.nextSlide());
    }

    createCounterContainer(createDivider=true) {
        this.counterContainer = document.createElement('div');
        this.counterContainer.classList.add('slider-controls_counter');

        if (createDivider) {
            this.counterContainerDivider = document.createElement('span');
            this.counterContainerDivider.classList.add('slider-counter-divider')
            this.counterContainerDivider.innerHTML = '/';
        }
    }

    initCounterPart() {

        this.createCounterContainer();

        this.valueContainer = document.createElement('span');
        this.countContainer = document.createElement('span');
        this.countContainer.classList.add('slider-counter-count');

        this.valueContainer.innerText = this.currentSlide + 1;
        this.countContainer.innerText = Math.round(this.slides.length / this.slidesPerScreen);

        this.counterContainer.appendChild(this.valueContainer);
        this.counterContainer.appendChild(this.counterContainerDivider);
        this.counterContainer.appendChild(this.countContainer);
    }

    initClickPointsPart() {
        const {
            controlsContainer,
            controlsMode,
        } = this.params;

        this.clickPoints = [];

        const screenCount = Math.round(this.slides.length / this.slidesPerScreen);

        this.createCounterContainer(false);

        this.counterContainer.innerHTML = '';

        for (let i=0; i<screenCount; i++) {
            const slidePosition = i * this.slidesPerScreen;

            const newPoint = document.createElement('button');

            newPoint.classList.add('slider-controls_point');
            newPoint.setAttribute('data-slide-number', slidePosition);
            newPoint.addEventListener('click', e=>this.targetSlide(slidePosition));

            this.clickPoints.push(newPoint);
            this.counterContainer.appendChild(newPoint);
        }
    }

    createButtons() {

        const {
            wrapContainer,
            controlsContainer,
            controlsMode,
            disableOnWidth
        } = this.params;

        controlsContainer.innerHTML = '';
        controlsContainer.classList.add('slider_controls');

        this.initArrowButtons();

        controlsContainer.appendChild(this.arrowLeftButton);

        if (controlsMode === 'counter') {
            this.initCounterPart();
        }

        if (controlsMode === 'points') {
            this.initClickPointsPart();
        }

        if (this.counterContainer) {
            controlsContainer.appendChild(this.counterContainer);
        }

        controlsContainer.appendChild(this.arrowRightButton);

        this.refreshButtonHighlights();
    }

    calcSlidesPerScreen() {
        const {
            wrapContainer
        } = this.params;

        const wrapperRects = wrapContainer.getBoundingClientRect();
        const slideRects = this.slides[0].getBoundingClientRect();

        this.slidesPerScreen = Math.round(wrapperRects.width / slideRects.width);
    }

    initSlides() {
        const {
            wrapContainer,
            collectByDataSlide
        } = this.params;

        this.slideContainers = wrapContainer.querySelectorAll('[data-slide]');

        if (collectByDataSlide) {

            const slides = {};

            for (const contentContainer of this.slideContainers) {

                const slideNumber = contentContainer.getAttribute('data-slide');

                if (slides.hasOwnProperty(slideNumber)) {
                    slides[slideNumber].innerHTML = slides[slideNumber].innerHTML + contentContainer.innerHTML;
                } else {
                    const slideTemplate = contentContainer.cloneNode(true);
                    slides[slideNumber] = slideTemplate;
                    slideTemplate.classList.add('slider-slide');
                    slideTemplate.style.transition = 'margin .25s linear';
                    wrapContainer.appendChild(slideTemplate);
                }

                contentContainer.classList.add('slider-original-data-hidden');
            }

            this.slides = Object.values(slides);
        } else {

            for (const slide of this.slideContainers) {
                slide.style.transition = 'margin .25s linear';
                this.slides.push(slide);
            }
        }
    }

    moveSlider() {
        const slideRect = this.slides[0].getBoundingClientRect();

        const offset = this.currentSlide * slideRect.width;
        this.slides[0].style.marginLeft = `-${offset}px`;
    }

    nextSlide() {
        
        if (this.currentSlide === this.slides.length-1) {
            return;
        }

        this.pauseAutoSlide();

        this.currentSlide += this.slidesPerScreen;
        if (this.currentSlide + this.slidesPerScreen > this.slides.length - 1) {
            this.currentSlide = this.slides.length - this.slidesPerScreen;
        }

        this.refreshButtonHighlights();
        this.moveSlider();

        this.runAutoslide();
    }

    prevSlide() {
        if (this.currentSlide === 0) {
            return;
        }

        this.pauseAutoSlide();
        
        this.currentSlide -= this.slidesPerScreen;
        if (this.currentSlide < 0) {
            this.currentSlide = 0;
        }

        this.refreshButtonHighlights();
        this.moveSlider();

        this.runAutoslide();
    }

    targetSlide(value) {

        this.pauseAutoSlide();
        
        this.currentSlide = value;
        this.refreshButtonHighlights();
        this.moveSlider();

        this.runAutoslide();
    }

    loopMoveSlide() {

        const nextSlide = this.currentSlide === this.slides.length - this.slidesPerScreen ? 0 : this.currentSlide + this.slidesPerScreen;
        this.currentSlide = nextSlide;

        if (this.currentSlide + this.slidesPerScreen > this.slides.length - 1) {
            this.currentSlide = this.slides.length - this.slidesPerScreen;
        }

        this.refreshButtonHighlights();

        this.moveSlider();
    }

    refreshButtonHighlights() {
        if (this.currentSlide + this.slidesPerScreen - 1 >= this.slides.length-1) {
            this.arrowRightButton.setAttribute('disabled', 'true');
        } else {
            this.arrowRightButton.removeAttribute('disabled');
        }

        if (this.currentSlide <= 0) {
            this.arrowLeftButton.setAttribute('disabled', 'true');
        } else {
            this.arrowLeftButton.removeAttribute('disabled');
        }

        if (this.clickPoints.length) {
            for (let i=0; i<this.clickPoints.length; i++) {
                const point = this.clickPoints[i];
                const slideNum = parseInt(point.getAttribute('data-slide-number'), 10);
                if (slideNum === this.currentSlide) {
                    point.classList.add('slider-controls_point--current')
                } else {
                    point.classList.remove('slider-controls_point--current')
                }
            }
        }

        if (this.valueContainer) {
            this.valueContainer.innerText = (this.currentSlide / this.slidesPerScreen) + 1;
        }
    }
}