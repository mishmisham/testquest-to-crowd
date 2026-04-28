
class SliderController {

    constructor(appendTargetList) {

        this.appendTargetList = appendTargetList;
        this.recalcDebounce = null;

        this.slidersData = {}; // key === container ID
        this.sliders = {};  // key === container ID

        this.init();
    }

    refreshSliders() {
        for (const slider of Object.values(this.sliders)) {
            slider.refreshDisplayValues();
        }
    }

    initSlider(params) {

        const {
            appendContainerID, // ID to wrap
            controlsAppendTargetID, // ID to add controls
            disableOnWidth=0, //if > 0 && appendContainerWidth > disableOnWidth remove slider
        } = params;

        const wrapContainer = document.getElementById(appendContainerID);
        const controlsContainer = document.getElementById(controlsAppendTargetID);

        if (!wrapContainer || this.slidersData[appendContainerID]) {
            return;
        }

        this.slidersData[appendContainerID] = {
            ...params,
            wrapContainer,
            controlsContainer,
        }

        this.sliders[appendContainerID] = new SliderComponent(this.slidersData[appendContainerID]);
    }

    init() {

        for (const params of this.appendTargetList) {
            this.initSlider(params);
        }

        this.watchResize();
    }

    watchResize() {
        window.addEventListener('resize', e=>{

            if (this.recalcDebounce) {
                clearTimeout(this.recalcDebounce);
            }

            this.recalcDebounce = setTimeout(()=>{
                this.refreshSliders();
            }, 100);
        });
    }
}