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
var SeaConstruction2D = /** @class */ (function (_super) {
    __extends(SeaConstruction2D, _super);
    function SeaConstruction2D(g2d) {
        var _this = _super.call(this, g2d) || this;
        _this.animName = '左入-第一人称';
        _this.isDoAnim = false;
        _this.url = 'displays/tenant/demo_WindEnergy/设计/海上风场/2版/风场-施工.json';
        _this.key = 'seaConstruction2D';
        var notifier = player_1.default.getNotifier();
        notifier.add(function (e) {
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
        return _this;
        // event.add('showPane', (key: any) => {
        //     this.getNode(key.key).a(key)
        //     if (!this.getNode(key.key).s('2d.visible')) {
        //         this.getNode(key.key).s('2d.visible', true)
        //         this.getNode(key.key === "collectorCircuit" ? "submarineCablePane" : "collectorCircuit").s('2d.visible', false)
        //     }
        //     player.setCurrentFrame(g2d, '弹出框', null, 0)
        //     player.play(g2d, '弹出框', this.getNode(key.key))
        // })
    }
    SeaConstruction2D.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        interactiveSea_1.sameinteractive.apply(this, arguments);
    };
    SeaConstruction2D.prototype.onPostDeserialize = function (json, dm, view, list) {
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        // player.resetDisplay();
        setTimeout(function () {
            player_1.default.play(view, '边框动画', null, '边框动画');
            player_1.default.play(view, '元素动画', null, '元素动画');
            player_1.default.play(view, '按钮出现');
            player_1.default.addEvent('边框动画', function () {
                // player.playSymbol(view, null, null);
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
    SeaConstruction2D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaConstruction2D.prototype.onTearDown = function () {
        player_1.default.removeAll(this.view);
        _super.prototype.onTearDown.call(this);
    };
    return SeaConstruction2D;
}(View_1.default));
exports.default = SeaConstruction2D;
