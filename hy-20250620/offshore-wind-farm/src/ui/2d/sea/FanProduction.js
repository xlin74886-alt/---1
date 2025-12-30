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
var util_1 = require("../../../util/util");
var player_1 = require("../../../util/player");
var config_1 = require("../../../config/config");
var interactive_1 = require("./interactive");
var stateColor = {
    '待机': 'rgb(226,250,87)',
    '离线': 'rgb(0,215,210)',
    '故障': 'rgb(255,45,0)',
    '并网': '#a0ecff'
};
var SeaFanProduction2D = /** @class */ (function (_super) {
    __extends(SeaFanProduction2D, _super);
    /**
     * 海上生产
     * @param g2d
     */
    function SeaFanProduction2D(g2d) {
        var _this = _super.call(this, g2d) || this;
        _this.url = 'displays/tenant/demo_WindEnergy/设计/海上单风机/生产.json';
        _this.key = 'seaFanProduction2D';
        var notifier = player_1.default.getNotifier();
        notifier.add(function (e) {
        });
        return _this;
    }
    SeaFanProduction2D.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        interactive_1.sameinteractive.apply(this, arguments);
    };
    SeaFanProduction2D.prototype.onPostDeserialize = function (json, dm, view, list) {
        var _this = this;
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        interactive_1.samePostDeserialize.apply(this, arguments);
        var fan = config_1.default.fanList[config_1.default.fanName];
        dm.getDataByTag('name').a('1645600257452107.name', fan.name);
        dm.getDataByTag('name').a('1645600257452535.stateName', fan.stateName);
        dm.getDataByTag('name').a('1645600257452535.fanColor', stateColor[fan.stateName || '并网']);
        dm.getDataByTag('fanBase').a('1645605027284601.datatime', util_1.formatDate(new Date(fan.datetime), 'YYYY-MM-DD HH:mm:SS'));
        dm.getDataByTag('fanList').a('ht.onSelectRow', function (row, data, view) {
            data.s('state', '收起');
            config_1.setConfig('fanName', row.label);
            _this.updateFanInfo();
        });
        setTimeout(function () {
            player_1.default.play(view, '边框动画');
            player_1.default.play(view, '元素出现', null, '元素出现', null, 3);
            player_1.default.addEvent('元素出现', function () {
                player_1.default.playSymbol(view, '不循环', null);
                if (config_1.default['update2d']) {
                    player_1.default.playSymbol(view, '循环', null);
                }
                if (!config_1.default.initFan) {
                    NotifierManager_1.default.fire('productModule', null);
                }
                else {
                    config_1.default.initFan = false;
                }
                _this.updateFanInfo();
            });
        }, 50);
    };
    SeaFanProduction2D.prototype.updateFanInfo = function () {
        var _a = this, dm = _a.dm, view = _a.view;
        var fan = config_1.default.fanList[config_1.default.fanName];
        var fanlist = dm.getDataByTag('fanList');
        dm.getDataByTag('name').a('1645600257452107.name', fan.name);
        dm.getDataByTag('name').a('1645600257452535.stateName', fan.stateName);
        dm.getDataByTag('name').a('1645600257452535.fanColor', stateColor[fan.stateName || '并网']);
        dm.getDataByTag('fanBase').a('1645605027284601.datatime', util_1.formatDate(new Date(fan.datetime), 'YYYY-MM-DD HH:mm:SS'));
        NotifierManager_1.default.fire('setName', fan.name);
        var index = 0;
        var source = fanlist.a('ht.dataSource');
        config_1.setConfig('stateName', fan.stateName);
        source.forEach(function (e, i) {
            if (e.label === config_1.default.fanName) {
                index = i;
            }
        });
        fanlist.a('ht.selectedIndex', [index]);
        if ((config_1.default.stateName === '并网' && config_1.default.fanState === 'off') || (config_1.default.stateName !== '并网' && config_1.default.fanState === 'on')) {
            view.fireInteractorEvent({
                kind: 'onDown',
                type: 'data',
                data: dm.getDataByTag('风机启停')
            });
        }
    };
    SeaFanProduction2D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaFanProduction2D.prototype.onSetup = function () {
        _super.prototype.onSetup.call(this);
        NotifierManager_1.default.add('powerProcess', this.powerProcess, this);
    };
    SeaFanProduction2D.prototype.onTearDown = function () {
        _super.prototype.onTearDown.call(this);
        NotifierManager_1.default.remove('powerProcess', this.powerProcess, this);
    };
    /**
    * 发电工艺
    */
    SeaFanProduction2D.prototype.powerProcess = function (state) {
        if (state === void 0) { state = 'on'; }
        var _a = this, view = _a.view, dm = _a.dm;
        if (state === 'on') {
            player_1.default.play(view, 'lighting04');
        }
    };
    return SeaFanProduction2D;
}(View_1.default));
exports.default = SeaFanProduction2D;
