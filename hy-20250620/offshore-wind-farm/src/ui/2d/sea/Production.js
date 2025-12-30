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
var interactiveSea_1 = require("./interactiveSea");
var SeaProduction2D = /** @class */ (function (_super) {
    __extends(SeaProduction2D, _super);
    function SeaProduction2D(g2d) {
        var _this = _super.call(this, g2d) || this;
        _this.animName = '左入-第一人称';
        _this.isDoAnim = false;
        _this.url = 'displays/tenant/demo_WindEnergy/设计/海上风场/2版/风场-生产.json';
        _this.key = 'seaProduction2D';
        var notifier = player_1.default.getNotifier();
        notifier.add(function (e) {
            // console.log(e)
            if (e.type === 'end')
                if (e.fileName === '漫游' && e.type === 'end') {
                    _this.isDoAnim = false;
                    _this.dm.getDataByTag('pauseBtn').a('text', '暂停动画');
                    _this.dm.getDataByTag('pauseBtn').s('2d.gray', true);
                    _this.dm.getDataByTag('stopBtn').s('2d.gray', true);
                    _this.dm.getDataByTag('roamBtn').s('2d.gray', false);
                    _this.dm.getDataByTag('initBtn').s('2d.gray', false);
                }
        });
        NotifierManager_1.default.add('changeButtonsState', function (datas) {
            _this.animName = datas.animName;
            setTimeout(function () {
                for (var key in datas) {
                    if (_this.getNode(key)) {
                        _this.getNode(key).s(datas[key].style);
                        _this.getNode(key).a(datas[key].attr);
                    }
                }
            }, 0.5e3);
        });
        NotifierManager_1.default.add('showPane', function (key) {
            _this.getNode(key.key).a(key);
            if (!_this.getNode(key.key).s('2d.visible')) {
                _this.getNode(key.key).s('2d.visible', true);
                _this.getNode(key.key === "collectorCircuit" ? "submarineCablePane" : "collectorCircuit").s('2d.visible', false);
            }
            player_1.default.setCurrentFrame(g2d, '弹出框', null, 0);
            player_1.default.play(g2d, '弹出框', _this.getNode(key.key));
        });
        return _this;
    }
    SeaProduction2D.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        interactiveSea_1.sameinteractive.apply(this, arguments);
    };
    SeaProduction2D.prototype.onPostDeserialize = function (json, dm, view, list) {
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        // player.resetDisplay();
        setTimeout(function () {
            player_1.default.play(view, '边框动画');
            player_1.default.play(view, '元素动画', null, '元素动画');
            player_1.default.play(view, '按钮出现');
            player_1.default.addEvent('元素动画', function () {
                player_1.default.playSymbol(view, '不循环', null);
                if (util_1.isDoSymbolAnim) {
                    player_1.default.playSymbol(view, '循环', null);
                    player_1.default.playSymbol(view, '光点');
                }
            });
        }, 50);
        this.getNode('panes').eachChild(function (d) {
            d.a('ht.close', function (e, data, g2d) {
                player_1.default.playBackward(g2d, '弹出框', data, '弹出框');
                player_1.default.addEvent('弹出框', function () {
                    data.s('2d.visible', false);
                });
            });
        });
    };
    SeaProduction2D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaProduction2D.prototype.onTearDown = function () {
        player_1.default.removeAll(this.view);
        _super.prototype.onTearDown.call(this);
    };
    return SeaProduction2D;
}(View_1.default));
exports.default = SeaProduction2D;
