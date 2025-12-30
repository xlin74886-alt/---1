"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var Main_1 = require("./ui/Main");
require("./util/mock"); // 不需要模拟时去掉这句
var main = new Main_1.default();
window.g = main;
/*

const totalModelNum = 28;
let modelNum = 0;
const totalImgNum = 84;
let imgNum = 0;
let finished = false;
const startTime = +new Date();
const loadedCb = () => {
    if (finished) return;
    if (modelNum === totalModelNum && imgNum === totalImgNum) {
        const currentTime = +new Date();
        if (currentTime - startTime < 3000) {
            setTimeout(() => {
                event.fire('finishLoaded', {});
            }, 3000 - (currentTime - startTime));
        }
        else {
            event.fire('finishLoaded', {});
        }
        finished = true;
    }
    const progress =  (modelNum + imgNum) / (totalModelNum + totalImgNum);
    progress <= 1 && event.fire('loadingProgress', progress);
};
ht.Default.handleModelLoaded = function(name, model) {
    modelNum < totalModelNum && ++modelNum;
    // !finished && console.log('model', modelNum)
    loadedCb();
}
ht.Default.handleImageLoaded = function(name, img) {
    imgNum < totalImgNum && ++imgNum;
    // !finished && console.log('img', imgNum)
    loadedCb();
}
ht.Default.handleUnfoundModel = function(name, model) {
    modelNum < totalModelNum && ++modelNum;
    // !finished && console.log('model', modelNum)
    loadedCb();
}
ht.Default.handleUnfoundImage = function(name, url) {
    imgNum < totalImgNum && ++imgNum;
    // !finished && console.log('img', imgNum)
    loadedCb();
}

// const myWin: any = window;
// myWin.WebFont.load({
//     custom: {
//         families: ['OVERT', 'DOUYU FONT']
//     },
//     active: function () {
//         // console.log('fonts loaded');
//     },
//     fontactive: function (familyName: string) {
//         // console.log('font loaded: ', familyName);
//     }
// });

const preLoadImgs = {
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun119.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun119.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun121.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun121.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun118.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun118.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun123.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun123.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun120.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun120.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun125.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun125.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun122.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun122.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun114.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun114.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun124.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun124.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun115.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun115.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun112.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun112.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun113.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun113.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun111.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun111.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun116.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun116.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun117.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun117.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun110.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun110.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun104.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun104.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun105.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun105.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun106.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun106.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun107.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun107.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun109.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun109.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun108.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun108.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun099.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun099.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun097.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun097.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun098.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun098.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun101.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun101.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun103.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun103.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun100.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun100.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun095.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun095.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun102.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun102.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun091.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun091.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun092.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun092.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun094.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun094.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun096.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun096.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun085.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun085.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun093.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun093.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun086.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun086.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun087.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun087.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun089.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun089.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun090.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun090.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun088.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun088.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun082.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun082.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun081.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun081.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun083.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun083.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun084.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun084.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun079.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun079.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun080.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun080.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun077.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun077.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun078.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun078.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun073.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun073.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun076.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun076.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun075.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun075.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun072.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun072.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun066.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun066.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun067.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun067.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun074.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun074.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun070.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun070.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun068.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun068.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun069.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun069.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun071.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun071.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun058.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun058.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun060.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun060.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun063.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun063.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun059.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun059.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun062.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun062.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun065.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun065.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun061.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun061.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun053.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun053.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun064.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun064.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun054.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun054.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun052.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun052.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun055.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun055.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun056.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun056.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun049.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun049.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun050.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun050.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun057.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun057.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun048.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun048.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun047.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun047.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun046.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun046.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun045.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun045.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun051.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun051.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun040.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun040.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun041.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun041.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun043.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun043.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun044.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun044.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun032.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun032.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun042.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun042.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun034.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun034.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun031.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun031.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun033.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun033.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun037.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun037.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun035.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun035.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun036.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun036.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun038.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun038.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun039.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun039.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun028.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun028.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun030.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun030.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun029.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun029.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun027.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun027.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun025.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun025.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun026.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun026.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun019.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun019.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun021.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun021.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun022.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun022.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun023.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun023.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun014.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun014.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun024.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun024.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun016.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun016.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun015.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun015.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun018.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun018.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun017.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun017.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun013.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun013.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun012.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun012.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun008.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun008.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun020.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun020.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun007.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun007.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun010.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun010.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun006.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun006.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun009.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun009.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun004.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun004.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun011.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun011.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun002.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun002.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun003.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun003.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun000.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun000.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun005.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun005.png",
    "assets/tenant/demo_WindEnergy/穿云动画/chuanyun001.png": "assets/tenant/demo_WindEnergy/穿云动画/chuanyun001.png"
};

for (let key in preLoadImgs) {
    ht.Default.setImage(key);
}

*/
var isPartsPage = window.location.pathname.includes('parts');
if (isPartsPage) {
    main.g2d.getView().style.display = 'none';
    main.switch2d('index');
    main.switch3d('fanParts3D');
}
