"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
var View_1 = require("./View");
var constant_1 = require("../util/constant");
var NotifierManager_1 = require("../util/NotifierManager");
var player_1 = require("../util/player");
var assetsSea_1 = require("../util/assetsSea");
var util_1 = require("../util/util");
// 加载页面
var LoadSea = /** @class */ (function (_super) {
    __extends(LoadSea, _super);
    function LoadSea(g2d) {
        var _this = _super.call(this, g2d) || this;
        _this.url = 'displays/tenant/demo_WindEnergy/设计/加载页.json';
        _this.key = 'loadSea';
        return _this;
    }
    LoadSea.prototype.handleSwitch = function (key) {
        _super.prototype.handleSwitch.call(this, key);
    };
    LoadSea.prototype.onPostDeserialize = function (json, dm, view, list) {
        player_1.default.playSymbol(view, null, null);
        ht.Default.callLater(function () {
            this.preLoad(this.onLoaded);
        }, this, null, 500);
    };
    LoadSea.prototype.handleInteractive = function (e) {
        var data = e.data, kind = e.kind, type = e.type;
    };
    /**
     * 加载完成
     */
    LoadSea.prototype.onLoaded = function () {
        ht.Default.callLater(function () {
            NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaProduction2D');
        }, null, null, 500);
        // event.fire(EVENT_SWITCH_3D_VIEW, 'seaFans3D')
    };
    LoadSea.prototype.handlePropertyChange = function (e) {
        var data = e.data, property = e.property, oldValue = e.oldValue, newValue = e.newValue;
        var _a = this, dm = _a.dm, view = _a.view;
        if (property === 'loadValue') {
            var percent = Number(Number(newValue * 100).toFixed(0));
            dm.getDataByTag('load').a('progress', ((percent >= 100) ? 100 : percent) + '%');
            dm.getDataByTag('load').a('percent', newValue);
        }
    };
    LoadSea.prototype.preLoad = function (callback) {
        var view = this.view;
        var all = assetsSea_1.images.length + assetsSea_1.models.length + assetsSea_1.compTypes.length + assetsSea_1.urls.length;
        var n = 0;
        var modelsNum = 0;
        ht.Default.handleImageLoaded = function () {
            n++;
            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }
        };
        ht.Default.handleModelLoaded = function (name) {
            n++;
            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }
            modelsNum++;
            if (modelsNum === assetsSea_1.models.length) {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'seaFans3D');
            }
        };
        ht.Default.handleUnfoundImage = function (name, url) {
            n++;
            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }
        };
        ht.Default.handleUnfoundModel = function (name, model, json) {
            n++;
            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }
            modelsNum++;
            if (modelsNum === assetsSea_1.models.length) {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'seaFans3D');
            }
        };
        assetsSea_1.models.forEach(function (e) {
            ht.Default.setShape3dModel(e, e);
        });
        assetsSea_1.images.forEach(function (e) {
            ht.Default.setImage(e);
        });
        assetsSea_1.compTypes.forEach(function (e) {
            ht.Default.setCompType(e, e);
            n++;
            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }
        });
        assetsSea_1.urls.forEach(function (e) {
            util_1.deserialize({ view: new ht.graph.GraphView }, e, function () {
                n++;
                view.firePropertyChange('loadValue', null, n / all);
                if (n === all) {
                    callback && callback();
                }
            });
        });
    };
    LoadSea.prototype.onSetup = function () {
        _super.prototype.onSetup.call(this);
    };
    LoadSea.prototype.onTearDown = function () {
        _super.prototype.onTearDown.call(this);
    };
    return LoadSea;
}(View_1.default));
exports.default = LoadSea;
