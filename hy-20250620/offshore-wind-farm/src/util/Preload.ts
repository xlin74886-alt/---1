import { deserialize } from "./util";

/**
 * 需要预加载的资源
 * image : 图片资源
 * objs : 模型资源
 * displays : 图纸
 * scenes : 场景
 */
const assets: { [name: string]: Array<string> } = {
    images: [
    ],
    objs: [

    ],
    displays: [],
    scenes: []
}
/**
 * 预加载
 */
export default class Preload {
    _percent = 0;
    _imgCount: 0;
    _shape3dModelCount: 0;
    _imageList: Array<string> = [];
    _shape3dModelList: Array<string> = [];
    _loaded = false;

    _maxTimeout = 30000; // 等待超时时间
    _timeoutTimer?: any;
    images: any[];
    objs: any[];

    constructor() {
    }

    /**
     * 初始化
     */
    init() {
        this.loadIamge();
        this.loadShape3dModel();
        this.loadUrl();
        this._imgCount = 0;
        this._shape3dModelCount = 0;
        const imgTotal = this._imageList.length,
            shape3dModelTotal = this._shape3dModelList.length;
        if (imgTotal === 0 && shape3dModelTotal === 0) {
            this.change(void (0), void (0), void (0));
        }
        this.images = [];
        this.objs = [];
        ht.Default.handleModelLoaded = (name: string, model: any) => {
            if (this._shape3dModelList.includes(name)) {
                this._shape3dModelCount++;
                this.change(name, model, 'model');
            }
            this.objs.push(name);
        }
        ht.Default.handleImageLoaded = (name: string, img: any) => {
            if (this._imageList.includes(name)) {
                this._imgCount++;
                this.change(name, img, 'img');
            }
            this.images.push(name);
        }
    }

    /**
     * 预加载图片
     */
    loadIamge() {
        let imageList: Array<string> = assets.images;
        // 去重
        imageList = Array.from(new Set(imageList));
        // 过滤掉已加载的资源
        this._imageList = [];
        let cacheMap: any = ht.Default.getImageMap();
        imageList.forEach(i => {
            if (!cacheMap[i]) {
                this._imageList.push(i);
            }
        })
        // 注册图片
        imageList.forEach(i => {
            ht.Default.setImage(i);
        });
    }

    /**
     * 预加载模型
     */
    loadShape3dModel() {
        let shape3dModelList: Array<string> = assets.objs;
        // 去重
        shape3dModelList = Array.from(new Set(shape3dModelList));
        // 过滤掉已加载的资源
        this._shape3dModelList = [];
        let cacheMap: any = ht.Default.getShape3dModelMap();
        shape3dModelList.forEach(i => {
            if (!cacheMap[i]) {
                this._shape3dModelList.push(i);
            }
        })
        // 注册模型
        shape3dModelList.forEach(i => {
            ht.Default.setShape3dModel(i, i);
        })
    }

    /**
     * 预加载图纸或者场景json
     */
    loadUrl() {
        const { displays = [], scenes = [] } = assets;
        let g2d = new ht.graph.GraphView;
        displays.forEach(i => {
            deserialize({ view: g2d }, i)
        })
        let g3d = new ht.graph3d.Graph3dView;
        scenes.forEach(i => {
            deserialize({ view: g3d }, i)
        })
    }

    /**
     * 加载中,可重写此方法
     * @param name 资源名称
     * @param target 资源对象
     * @param type 类型:图片或者模型
     */
    onLoading(precent?: number, name?: string, target?: any, type?: string) {

    }

    /**
     * 加载中
     * @param name 资源名称
     * @param target 资源对象
     * @param type 类型:图片或者模型
     */
    change(name: string, target: any, type?: string) {
        if (!this._loaded) {
            this.delay();
            const imgTotal = this._imageList.length,
                shape3dModelTotal = this._shape3dModelList.length;
            let percent: number;
            if (imgTotal === 0 && (shape3dModelTotal !== 0)) {
                percent = this._percent = this._shape3dModelCount / shape3dModelTotal;
            } else if (shape3dModelTotal === 0 && imgTotal !== 0) {
                percent = this._percent = this._imgCount / imgTotal;
            } else if (imgTotal === 0 && shape3dModelTotal === 0) {
                percent = this._percent = 1;
            } else {
                percent = this._percent = (this._imgCount / imgTotal + this._shape3dModelCount / shape3dModelTotal) / 2;
            }
            // console.log(this._imgCount, this._shape3dModelCount, this._percent)
            if (percent >= 1) {
                this.clearDelay();
                this._loaded = true;
                this.onLoaded(percent, name, target, type);
            } else {
                this.onLoading(percent, name, target, type);
            }
        }
    }

    /**
     * 加载完成,可重写此方法
     * @param percent
     * @param name 资源名称
     * @param target 资源对象
     * @param type 类型:图片或者模型
     */
    onLoaded(percent?: number, name?: string, target?: any, type?: string) {
    }

    delay() {
        this.clearDelay();
        this._timeoutTimer = setTimeout(() => {
            console.warn('timeout');
            this._loaded = true;
            this.onLoaded(1);
            this.clearDelay();
            this.onLoaded = () => { };
        }, this._maxTimeout)
    }

    clearDelay() {
        if (this._timeoutTimer) {
            clearTimeout(this._timeoutTimer);
            this._timeoutTimer = void (0);
        }
    }

    getAssets() {
        return {
            images: this.images,
            objs: this.objs
        }
    }
}

