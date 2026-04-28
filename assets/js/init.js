

const initSlogans = () => {
    new Slogans({
        idList: [
            'slogans-1',
            'slogans-2'
        ],
        slogans: [
            'Дело помощи утопающим — дело рук самих утопающих!',
            'Шахматы двигают вперёд не только культуру, но и экономику!',
            'Лёд тронулся, господа присяжные заседатели!'
        ]
    });
}

const initSliders = () => {
    new SliderController([
        {
            autoSlide: false,
            appendContainerID: 'steps-list',
            controlsAppendTargetID: 'steps-list-slider-controls',
            controlsMode: 'points',
            disableOnWidth: 1095,
            collectByDataSlide: true,
        },
        {
            autoSlide: true,
            autoslideTimeout: 4000,
            appendContainerID: 'employers-list',
            controlsAppendTargetID: 'employers-list-slider-controls',
            controlsMode: 'counter',
        }
    ])
}

document.addEventListener('DOMContentLoaded', ()=>{
    initSlogans();
    initSliders();
})