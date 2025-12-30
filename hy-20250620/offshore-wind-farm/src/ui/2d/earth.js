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
var View_1 = require("../View");
var NotifierManager_1 = require("../../util/NotifierManager");
var player_1 = require("../../util/player");
var DR = Math.PI / 180;
var PI2 = Math.PI * 2;
var Earth2dView = /** @class */ (function (_super) {
    __extends(Earth2dView, _super);
    function Earth2dView(g2d) {
        var _this = _super.call(this, g2d) || this;
        _this.url = 'displays/tenant/demo_WindEnergy/设计/地球.json';
        _this.key = 'earth2d';
        NotifierManager_1.default.add('toggleBottomVisible', function (visible) {
            var bottomNode = _this.dm.getDataByTag('bottom');
            bottomNode.s('2d.visible', visible);
        });
        NotifierManager_1.default.add('loadingProgress', function (progress) {
            var loadProgess = _this.dm.getDataByTag('loadProgess');
            if (loadProgess) {
                loadProgess.a({
                    'percent': progress,
                    'progress': Math.ceil(progress * 100) + '%'
                });
            }
        });
        return _this;
    }
    Earth2dView.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
    };
    Earth2dView.prototype.onPostDeserialize = function (json, dm, view, list) {
        var _this = this;
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        player_1.default.play(view, '出场');
        player_1.default.playSymbol(view, null, this.dm.getDataByTag('loadCircle'));
        if (this._loaded) {
            this.finishLoaded();
        }
        else {
            NotifierManager_1.default.add('finishLoaded', function () {
                _this._loaded = true;
                _this.finishLoaded();
            });
        }
    };
    Earth2dView.prototype.finishLoaded = function () {
        var loadPanel = this.dm.getDataByTag('loadPanel');
        loadPanel && loadPanel.s('2d.visible', false);
        var view = this.view;
        player_1.default.playSymbol(view, null, null);
        setTimeout(function () { return player_1.default.play(view, '切换按钮'); }, 1000);
        player_1.default.play(view, '边框动画');
        player_1.default.play(view, '左侧图标出现');
        player_1.default.play(view, '底板出现');
        player_1.default.play(view, '出场');
        var leftTopNode = this.dm.getDataByTag('leftTop');
        var leftBottomNode = this.dm.getDataByTag('leftBottom');
        this._fanAni = ht.Default.startAnim({
            frames: Infinity,
            interval: 0,
            action: function () {
                leftTopNode.a({
                    rotate1: (leftTopNode.a('rotate1') + 5 * DR) % PI2,
                    rotate2: (leftTopNode.a('rotate2') - 5 * DR) % PI2,
                    rotate3: (leftTopNode.a('rotate3') + 5 * DR) % PI2,
                });
                leftBottomNode.a({
                    rotate1: (leftBottomNode.a('rotate1') - 5 * DR) % PI2,
                    rotate2: (leftBottomNode.a('rotate2') + 5 * DR) % PI2,
                    rotate3: (leftBottomNode.a('rotate3') - 5 * DR) % PI2,
                    rotate4: (leftBottomNode.a('rotate4') + 5 * DR) % PI2,
                });
            }
        });
    };
    Earth2dView.prototype.onTearDown = function () {
        _super.prototype.onTearDown.call(this);
        this._fanAni && this._fanAni.stop();
    };
    return Earth2dView;
}(View_1.default));
exports.default = Earth2dView;
