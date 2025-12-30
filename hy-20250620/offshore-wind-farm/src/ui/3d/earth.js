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
var constant_1 = require("../../util/constant");
var NotifierManager_1 = require("../../util/NotifierManager");
var player_1 = require("../../util/player");
var Earth3dView = /** @class */ (function (_super) {
    __extends(Earth3dView, _super);
    function Earth3dView(g3d) {
        var _this = _super.call(this, g3d) || this;
        _this.url = 'scenes/tenant/demo_WindEnergy/地球一级场景更新.json';
        _this.key = 'earth3d';
        return _this;
    }
    Earth3dView.prototype.handleInteractive = function (e) {
        var _this = this;
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
        var view = this.view;
        var dm = this.dm;
        if (kind === 'clickData') {
            var displayName = data.getDisplayName();
            if (displayName === 'logo') {
                player_1.default.play(this.view, '开场logo消失');
                view.moveCamera([16.8, 1946.4, 3150.2], [16.8, 1946.4, -378.8], {
                    duration: 1500
                });
                setTimeout(function () { return player_1.default.play(_this.view, '摄像机'); }, 1550);
                ['盒子裁切', '环绕线1', '环绕线2', '地球自转', '环绕线自转'].forEach(function (s) { return player_1.default.play(_this.view, s); });
                setTimeout(function () { return player_1.default.play(_this.view, '地标出现'); }, 7500);
                setTimeout(function () { return player_1.default.play(_this.view, '地标动画'); }, 8500);
                // 关闭 2d 底部托盘
                NotifierManager_1.default.fire('toggleBottomVisible', false);
                return;
            }
            if (displayName === '地球表面') {
                view.moveCamera([195.5, 2684, 1917], [-38.8, 1979.3, -211.6], {
                    duration: 1200
                });
                player_1.default.setCurrentFrame(this.view, '地球自转', null, 0);
                return;
            }
            if (['地标流光', '地标03', '地标01'].indexOf(displayName) > -1) {
                setTimeout(function () { return player_1.default.play(_this.view, '流光'); }, 2000);
                player_1.default.play(this.view, '中国地图过度线');
                setTimeout(function () { return player_1.default.play(_this.view, '中国地图呈现'); }, 500);
                setTimeout(function () { return player_1.default.play(_this.view, '装饰环循环'); }, 0);
                setTimeout(function () { return player_1.default.play(_this.view, '地标循环'); }, 0);
                player_1.default.play(this.view, '地标中国点击');
                view.moveCamera([331.5, 2623.75, 1430.3], [135.2, 2269, -524.7], {
                    duration: 1500
                });
                // 禁止 3d 场景交互
                view.setRotatable(false);
                view.setZoomable(false);
                view.setPannable(false);
                view.setWalkable(false);
                view.setResettable(false);
                dm.getDataByTag('earthSurface').s('3d.selectable', false);
                return;
            }
            if (displayName === '中国地图表面_福建') {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'province2d');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'province3d');
                return;
            }
        }
        if (kind === 'onEnter' && type === 'data') {
            var displayName = data.getDisplayName();
            if (displayName === '中国地图表面_福建') {
                ['福建', '地标归一'].forEach(function (s) { return player_1.default.play(_this.view, s); });
                player_1.default.pause('地标循环');
            }
        }
        if (kind === 'onLeave' && type === 'data') {
            var displayName = data.getDisplayName();
            if (displayName === '中国地图表面_福建') {
                ['福建', '地标归一'].forEach(function (s) { return player_1.default.playBackward(_this.view, s); });
                player_1.default.resume('地标循环');
            }
        }
    };
    Earth3dView.prototype.onPostDeserialize = function (json, dm, view, list) {
        var _this = this;
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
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
    Earth3dView.prototype.finishLoaded = function () {
        var _this = this;
        setTimeout(function () { return player_1.default.play(_this.view, '开场logo1'); }, 2500);
        setTimeout(function () { return player_1.default.play(_this.view, '开场logo1循环'); }, 2500);
        player_1.default.play(this.view, '星星移动');
        setTimeout(function () { return player_1.default.play(_this.view, '开场转动镜头'); }, 3500);
    };
    Earth3dView.prototype.onTearDown = function () {
        _super.prototype.onTearDown.call(this);
        var view = this.view;
        view.setRotatable(true);
        view.setZoomable(true);
        view.setPannable(true);
        view.setWalkable(true);
        view.setResettable(true);
    };
    return Earth3dView;
}(View_1.default));
exports.default = Earth3dView;
