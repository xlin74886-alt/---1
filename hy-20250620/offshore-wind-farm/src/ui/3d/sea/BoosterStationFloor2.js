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
// import player from '../../../util/player';
var util_1 = require("../../../util/util");
var Easing_1 = require("../../../util/Easing");
var SeaBoosterStationfloor23D = /** @class */ (function (_super) {
    __extends(SeaBoosterStationfloor23D, _super);
    function SeaBoosterStationfloor23D(g3d) {
        var _this = _super.call(this, g3d) || this;
        _this.initCamera = {
            eye: [-1613.6618018902686, 193.21989090869505, 2707.339000379697],
            center: [-1526.45258, 84.1043, 2648.77001]
        };
        _this.patrols = ['巡检机器人（1号）', '巡检机器人（2号）'];
        _this.g3d = g3d;
        _this.url = 'scenes/tenant/demo_WindEnergy/海上风机/升压站2层.json';
        _this.key = 'SeaBoosterStationfloor23D';
        var player = _this.player = new ht.animationplayer();
        var notifier = player.getNotifier();
        notifier.add(function (e) {
            if (e.type === 'end') {
                if (_this.patrols.indexOf(e.fileName) >= 0) {
                    var i = _this.patrols.indexOf(e.fileName);
                    _this.getNode('patrolSpecialEffects').getChildAt(i).a('isRunning', false);
                    player.play(g3d, '结果切换' + e.fileName.substring(5));
                    return;
                }
                if (e.fileName.substring(0, 4) === "结果切换" && _this.patrols.indexOf('巡检机器人' + e.fileName.substring(4)) >= 0) {
                    setTimeout(function () {
                        player.playBackward(g3d, e.fileName);
                    }, util_1.random(3e3, 6e3));
                }
            }
            if (e.type === "backwardEnd") {
                if (e.fileName.substring(0, 4) === "结果切换" && _this.patrols.indexOf('巡检机器人' + e.fileName.substring(4)) >= 0) {
                    var i = _this.patrols.indexOf('巡检机器人' + e.fileName.substring(4));
                    _this.getNode('patrolSpecialEffects').getChildAt(i).a('isRunning', true);
                    player.play(g3d, '巡检机器人' + e.fileName.substring(4));
                    return;
                }
            }
        });
        NotifierManager_1.default.add('moveCameraFloor23D', function (key) {
            g3d.moveCamera(key.eye, key.center, true);
        });
        NotifierManager_1.default.add('quitInspection', function (key) {
            _this.keepEyeNode = null;
            if (key === _this.key) {
                _this.restCamera();
                _this.g3d.setNear(10);
            }
        });
        return _this;
    }
    SeaBoosterStationfloor23D.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
        var view = this.view;
        var dm = this.dm;
        var tag = data ? data.getTag() : undefined;
        var displayName = data ? data.getDisplayName() : undefined;
        var parent = data ? data.getParent() : undefined;
        var parentDisplayName = parent ? parent.getDisplayName() : undefined;
        if (kind === 'onDown') {
            if (parentDisplayName && parentDisplayName.indexOf('巡检机器人') > -1) {
                NotifierManager_1.default.fire('quitInspectionGray', false);
                this.g3d.flyTo(parent.getChildAt(0), {
                    distance: 4,
                    direction: [0.024374353508225803, 0.4521808787909611, 0.8915931492260865]
                });
                this.g3d.setNear(1);
                this.keepEyeNode = parent.getChildAt(0);
            }
        }
        if (kind === 'onDoubleClick') {
        }
        if (kind === "doubleClickBackground") {
            this.restCamera();
        }
    };
    SeaBoosterStationfloor23D.prototype.handleDataPropertyChangeListener = function (e) {
        _super.prototype.handleDataPropertyChangeListener.call(this, e);
        var property = e.property, data = e.data;
        var tag = data ? data.getTag() : undefined;
        var displayName = data ? data.getDisplayName() : undefined;
        var parent = data ? data.getParent() : undefined;
        var parentDisplayName = parent ? parent.getDisplayName() : undefined;
        if (property === "position") {
            if (parentDisplayName && parentDisplayName.indexOf('巡检机器人') > -1) {
                if (this.keepEyeNode) {
                    this.g3d.flyTo(this.keepEyeNode, {
                        distance: 4,
                        direction: [0.024374353508225803, 0.4521808787909611, 0.8915931492260865]
                    });
                }
            }
        }
    };
    SeaBoosterStationfloor23D.prototype.handlePropertyChange = function (e) {
        _super.prototype.handlePropertyChange.call(this, e);
        var _a = this, dm = _a.dm, view = _a.view;
        if (e.property === 'eye') {
        }
    };
    SeaBoosterStationfloor23D.prototype.onPostDeserialize = function (json, dm, view, list) {
        var _this = this;
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        view.setFogDisabled(true);
        this.restCamera(function () {
            _this.patrols.forEach(function (d, i) {
                setTimeout(function () {
                    _this.player.playBackward(view, '结果切换' + d.substring(5));
                }, util_1.random(3e3, 6e3));
            });
            _this.playAnim();
        });
    };
    SeaBoosterStationfloor23D.prototype.restCamera = function (callBack) {
        this.g3d.moveCamera(this.initCamera.eye, this.initCamera.center, {
            duration: 2000,
            finishFunc: function () {
                callBack && callBack();
            }
        });
    };
    SeaBoosterStationfloor23D.prototype.playAnim = function () {
        var _this = this;
        var view = this.view, patrolSpecialEffects = this.getNode('patrolSpecialEffects');
        var config = {
            duration: 2e3,
            easing: Easing_1.default.easeNone,
            action: function (v, t) {
                patrolSpecialEffects.eachChild(function (d) {
                    if (d.a('isRunning'))
                        _this.player.setCurrentFrame(view, '巡检特效', d, 180 * v);
                });
            },
            finishFunc: function () {
                _this._playAnim = util_1.startAnim(config);
            }
        };
        this._playAnim = util_1.startAnim(config);
    };
    SeaBoosterStationfloor23D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaBoosterStationfloor23D.prototype.onTearDown = function () {
        this.dm.setBackground('#000');
        this.player.removeAll(this.view);
        this.keepEyeNode = null;
        _super.prototype.onTearDown.call(this);
    };
    return SeaBoosterStationfloor23D;
}(View_1.default));
exports.default = SeaBoosterStationfloor23D;
