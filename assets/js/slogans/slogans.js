
class Slogans {

    constructor({ idList, slogans }) {
        this.idList = idList;
        this.slogans = slogans;
        this.containers = [];
        this.recalcDebounce = null;
        
        this.init();
    }

    init() {
        this.findContainers();
        this.addSlogans();
        this.watchResize();
    }

    watchResize() {
        window.addEventListener('resize', e=>{

            if (this.recalcDebounce) {
                clearTimeout(this.recalcDebounce);
            }

            this.recalcDebounce = setTimeout(()=>{
                this.addSlogans();
            }, 100);
        });
    }

    findContainers() {
        for (const id of this.idList) {
            const container = document.getElementById(id);

            if (!container) {
                continue;
            }

            this.containers.push(container);
        }
    }

    countPlusIterations(textValue) {
        const textTempContainer = document.createElement('div');
        textTempContainer.innerHTML = textValue;
        textTempContainer.style.position = 'absolute';
        textTempContainer.style.zIndex = '-1';
        textTempContainer.style.opacity = '0';
        document.body.appendChild(textTempContainer);

        const rects = textTempContainer.getBoundingClientRect();
        const plusCounts = Math.round(window.innerWidth / rects.width);

        document.body.removeChild(textTempContainer);

        return plusCounts;
    }

    getSloganLine() {
        let str = '<div class="slogans-container"><div class="slogans-content">';

        let textPart = '';

        for (const slogan of this.slogans) {
            const text = `${slogan} <span class="slogans-content-divider">•</span> `
            textPart += `<span>${text}</span>`;
        }

        str += textPart;

        const plusCounts = this.countPlusIterations(textPart);

        for (let i=0; i<=plusCounts; i++) {
            str += textPart;
        }

        str += '</div></div>';

        return str;
    }

    addSlogans() {
        const textHtml = this.getSloganLine();

        for (const container of this.containers) {
            container.innerHTML = textHtml;
        }
    }
}