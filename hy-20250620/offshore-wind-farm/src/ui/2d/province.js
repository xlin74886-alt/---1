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
var Province2dView = /** @class */ (function (_super) {
    __extends(Province2dView, _super);
    function Province2dView(g2d) {
        var _this = _super.call(this, g2d) || this;
        _this.url = 'displays/tenant/demo_WindEnergy/设计/省份.json';
        _this.key = 'province2d';
        return _this;
    }
    Province2dView.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
        if (kind === 'clickData') {
            if (data && data.getTag() === 'toggleBtn') {
                data.s('state', data.s('state') === '风场信息' ? '节能减排' : '风场信息');
                var czxxNode = this.dm.getDataByTag('czxx'); // 场站信息面板
                var jnjpNode = this.dm.getDataByTag('jnjp'); // 节能减排面板
                czxxNode.s('2d.visible', data.s('state') === '风场信息');
                jnjpNode.s('2d.visible', data.s('state') !== '风场信息');
            }
            if (data && data.getDisplayName() === '返回上级') {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'earth2d');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'earth3d');
            }
        }
    };
    Province2dView.prototype.onPostDeserialize = function (json, dm, view, list) {
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        player_1.default.playSymbol(view, null, null);
        player_1.default.play(view, '边框动画');
        player_1.default.play(view, '切换按钮');
        player_1.default.play(view, '分割线出现');
        player_1.default.play(view, '左侧数据底板');
        player_1.default.play(view, '左侧图标出现');
    };
    return Province2dView;
}(View_1.default));
exports.default = Province2dView;
