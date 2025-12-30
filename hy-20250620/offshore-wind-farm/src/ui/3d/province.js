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
var constant_1 = require("../../util/constant");
var player_1 = require("../../util/player");
var isEnterTo = false;
var Province3dView = /** @class */ (function (_super) {
    __extends(Province3dView, _super);
    function Province3dView(g3d) {
        var _this = _super.call(this, g3d) || this;
        _this.url = 'scenes/tenant/demo_WindEnergy/福建省.json';
        _this.key = 'province3d';
        return _this;
    }
    Province3dView.prototype.handleInteractive = function (e) {
        var _this = this;
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
        var view = this.view;
        var dm = this.dm;
        if (kind === 'clickData') {
            var displayName = data.getDisplayName();
            if (displayName === '风机logo机身') {
                setTimeout(function () { return player_1.default.play(_this.view, '屏幕出现'); }, 0);
                setTimeout(function () { return player_1.default.play(_this.view, '屏幕流动'); }, 2900);
                setTimeout(function () { return player_1.default.play(_this.view, '面板'); }, 3000);
                setTimeout(function () { return player_1.default.play(_this.view, '屏幕播报流光'); }, 500);
                ['扇叶转动01', '底座移动散开', '流光'].forEach(function (s) { return player_1.default.play(_this.view, s); });
                player_1.default.remove('底座循环动画');
                view.moveCamera([4288.2, 1926.4, 1914.2], [-3422, -1390, -4955.5], {
                    duration: 5000
                });
                view.setRotatable(false);
                view.setZoomable(false);
                view.setPannable(false);
                view.setWalkable(false);
                view.setResettable(false);
            }
        }
        if (kind === 'doubleClickData') {
            var displayName = data.getDisplayName();
            if (displayName === '风机logo机身') {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'centerControll2d');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'centerControll3d');
            }
        }
        if (kind === 'onEnter' && type === 'data') {
            var displayName = data.getDisplayName();
            if (displayName === '风机logo机身') {
                view.getView().style.cursor = 'pointer';
            }
            if (displayName === '福州市' && !isEnterTo) {
                player_1.default.play(view, '福州市上升');
                setTimeout(function () { return player_1.default.play(view, '风机出现'); }, 1000);
                setTimeout(function () { return player_1.default.play(view, '底座循环动画'); }, 2000);
                isEnterTo = true;
            }
        }
        if (kind === 'onLeave' && type === 'data') {
            var displayName = data.getDisplayName();
            if (displayName === '风机logo机身') {
                view.getView().style.cursor = 'default';
            }
        }
    };
    Province3dView.prototype.onPostDeserialize = function (json, dm, view, list) {
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        setTimeout(function () { return player_1.default.play(view, '福建省出现'); }, 2500);
        setTimeout(function () { return player_1.default.play(view, '边缘呼吸'); }, 4500);
        player_1.default.play(view, '地板移动');
        view.moveCamera([1731.5, 2048.5, 6138.85], [51.6, -904, -3094], {
            duration: 3000
        });
    };
    Province3dView.prototype.onTearDown = function () {
        _super.prototype.onTearDown.call(this);
        isEnterTo = false;
        var view = this.view;
        view.setRotatable(true);
        view.setZoomable(true);
        view.setPannable(true);
        view.setWalkable(true);
        view.setResettable(true);
    };
    return Province3dView;
}(View_1.default));
exports.default = Province3dView;
