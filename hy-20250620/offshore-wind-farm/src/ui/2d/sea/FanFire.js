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
var View_1 = require("../../View");
var NotifierManager_1 = require("../../../util/NotifierManager");
var player_1 = require("../../../util/player");
var config_1 = require("../../../config/config");
var interactive_1 = require("./interactive");
var SeaFanFire2D = /** @class */ (function (_super) {
    __extends(SeaFanFire2D, _super);
    /**
     * 海上消防
     * @param g2d
     */
    function SeaFanFire2D(g2d) {
        var _this = _super.call(this, g2d) || this;
        _this.url = 'displays/tenant/demo_WindEnergy/设计/海上单风机/消防.json';
        _this.key = 'seaFanFire2D';
        var notifier = player_1.default.getNotifier();
        notifier.add(function (e) {
        });
        return _this;
    }
    SeaFanFire2D.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        interactive_1.sameinteractive.apply(this, arguments);
    };
    SeaFanFire2D.prototype.onPostDeserialize = function (json, dm, view, list) {
        var _a, _b;
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        interactive_1.samePostDeserialize.apply(this, arguments);
        (_a = dm.getDataByTag('线框模式')) === null || _a === void 0 ? void 0 : _a.s('2d.visible', false);
        (_b = dm.getDataByTag('风机启停')) === null || _b === void 0 ? void 0 : _b.s('2d.visible', false);
        setTimeout(function () {
            player_1.default.play(view, '边框动画');
            player_1.default.play(view, '元素出现', null, '元素出现', null, 3);
            player_1.default.addEvent('元素出现', function () {
                player_1.default.playSymbol(view, '不循环', null);
                if (config_1.default['update2d']) {
                    player_1.default.playSymbol(view, '循环', null);
                }
                NotifierManager_1.default.fire('fireModule', null);
            });
        }, 50);
    };
    SeaFanFire2D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaFanFire2D.prototype.onTearDown = function () {
        _super.prototype.onTearDown.call(this);
    };
    return SeaFanFire2D;
}(View_1.default));
exports.default = SeaFanFire2D;
