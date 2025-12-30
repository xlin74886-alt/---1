"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var util_1 = require("./util");
/**
 * 需要预加载的资源
 * image : 图片资源
 * objs : 模型资源
 * displays : 图纸
 * scenes : 场景
 */
var assets = {
    images: [],
    objs: [],
    displays: [],
    scenes: []
};
/**
 * 预加载
 */
var Preload = /** @class */ (function () {
    function Preload() {
        this._percent = 0;
        this._imageList = [];
        this._shape3dModelList = [];
        this._loaded = false;
        this._maxTimeout = 30000; // 等待超时时间
    }
    /**
     * 初始化
     */
    Preload.prototype.init = function () {
        var _this = this;
        this.loadIamge();
        this.loadShape3dModel();
        this.loadUrl();
        this._imgCount = 0;
        this._shape3dModelCount = 0;
        var imgTotal = this._imageList.length, shape3dModelTotal = this._shape3dModelList.length;
        if (imgTotal === 0 && shape3dModelTotal === 0) {
            this.change(void (0), void (0), void (0));
        }
        this.images = [];
        this.objs = [];
        ht.Default.handleModelLoaded = function (name, model) {
            if (_this._shape3dModelList.includes(name)) {
                _this._shape3dModelCount++;
                _this.change(name, model, 'model');
            }
            _this.objs.push(name);
        };
        ht.Default.handleImageLoaded = function (name, img) {
            if (_this._imageList.includes(name)) {
                _this._imgCount++;
                _this.change(name, img, 'img');
            }
            _this.images.push(name);
        };
    };
    /**
     * 预加载图片
     */
    Preload.prototype.loadIamge = function () {
        var _this = this;
        var imageList = assets.images;
        // 去重
        imageList = Array.from(new Set(imageList));
        // 过滤掉已加载的资源
        this._imageList = [];
        var cacheMap = ht.Default.getImageMap();
        imageList.forEach(function (i) {
            if (!cacheMap[i]) {
                _this._imageList.push(i);
            }
        });
        // 注册图片
        imageList.forEach(function (i) {
            ht.Default.setImage(i);
        });
    };
    /**
     * 预加载模型
     */
    Preload.prototype.loadShape3dModel = function () {
        var _this = this;
        var shape3dModelList = assets.objs;
        // 去重
        shape3dModelList = Array.from(new Set(shape3dModelList));
        // 过滤掉已加载的资源
        this._shape3dModelList = [];
        var cacheMap = ht.Default.getShape3dModelMap();
        shape3dModelList.forEach(function (i) {
            if (!cacheMap[i]) {
                _this._shape3dModelList.push(i);
            }
        });
        // 注册模型
        shape3dModelList.forEach(function (i) {
            ht.Default.setShape3dModel(i, i);
        });
    };
    /**
     * 预加载图纸或者场景json
     */
    Preload.prototype.loadUrl = function () {
        var _a = assets.displays, displays = _a === void 0 ? [] : _a, _b = assets.scenes, scenes = _b === void 0 ? [] : _b;
        var g2d = new ht.graph.GraphView;
        displays.forEach(function (i) {
            util_1.deserialize({ view: g2d }, i);
        });
        var g3d = new ht.graph3d.Graph3dView;
        scenes.forEach(function (i) {
            util_1.deserialize({ view: g3d }, i);
        });
    };
    /**
     * 加载中,可重写此方法
     * @param name 资源名称
     * @param target 资源对象
     * @param type 类型:图片或者模型
     */
    Preload.prototype.onLoading = function (precent, name, target, type) {
    };
    /**
     * 加载中
     * @param name 资源名称
     * @param target 资源对象
     * @param type 类型:图片或者模型
     */
    Preload.prototype.change = function (name, target, type) {
        if (!this._loaded) {
            this.delay();
            var imgTotal = this._imageList.length, shape3dModelTotal = this._shape3dModelList.length;
            var percent = void 0;
            if (imgTotal === 0 && (shape3dModelTotal !== 0)) {
                percent = this._percent = this._shape3dModelCount / shape3dModelTotal;
            }
            else if (shape3dModelTotal === 0 && imgTotal !== 0) {
                percent = this._percent = this._imgCount / imgTotal;
            }
            else if (imgTotal === 0 && shape3dModelTotal === 0) {
                percent = this._percent = 1;
            }
            else {
                percent = this._percent = (this._imgCount / imgTotal + this._shape3dModelCount / shape3dModelTotal) / 2;
            }
            // console.log(this._imgCount, this._shape3dModelCount, this._percent)
            if (percent >= 1) {
                this.clearDelay();
                this._loaded = true;
                this.onLoaded(percent, name, target, type);
            }
            else {
                this.onLoading(percent, name, target, type);
            }
        }
    };
    /**
     * 加载完成,可重写此方法
     * @param percent
     * @param name 资源名称
     * @param target 资源对象
     * @param type 类型:图片或者模型
     */
    Preload.prototype.onLoaded = function (percent, name, target, type) {
    };
    Preload.prototype.delay = function () {
        var _this = this;
        this.clearDelay();
        this._timeoutTimer = setTimeout(function () {
            console.warn('timeout');
            _this._loaded = true;
            _this.onLoaded(1);
            _this.clearDelay();
            _this.onLoaded = function () { };
        }, this._maxTimeout);
    };
    Preload.prototype.clearDelay = function () {
        if (this._timeoutTimer) {
            clearTimeout(this._timeoutTimer);
            this._timeoutTimer = void (0);
        }
    };
    Preload.prototype.getAssets = function () {
        return {
            images: this.images,
            objs: this.objs
        };
    };
    return Preload;
}());
exports.default = Preload;
