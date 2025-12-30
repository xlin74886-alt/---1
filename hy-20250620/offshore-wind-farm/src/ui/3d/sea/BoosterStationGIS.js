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
var SeaBoosterStationGIS3d = /** @class */ (function (_super) {
    __extends(SeaBoosterStationGIS3d, _super);
    function SeaBoosterStationGIS3d(g3d) {
        var _this = _super.call(this, g3d) || this;
        _this.initCamera = {
            eye: [646.032932280249, 715.0605875544773, 353.6054516713256],
            center: [118.59914265017115, 130.01510316760047, 27.358665411826447]
        };
        _this.isInit = true;
        _this.patrols = ['巡检机器人变换', '机器人巡检（4号）', '机器人巡检（5号）', '机器人巡检（GIS）'];
        _this.g3d = g3d;
        _this.url = 'scenes/tenant/demo_WindEnergy/海上风机/海岸GIS室内.json';
        _this.key = 'seaBoosterStationGIS3d';
        NotifierManager_1.default.add('moveCameraGIS3d', function (key) {
            g3d.moveCamera(key.eye, key.center, true);
        });
        var player = _this.player = new ht.animationplayer();
        var notifier = player.getNotifier();
        notifier.add(function (e) {
            if (_this.key !== 'seaBoosterStationGIS3d')
                return;
            if (e.type === 'end') {
                if (e.fileName === '巡检机器人变换') {
                    player.play(g3d, '机器人巡检（3号）');
                    player.playBackward(g3d, '结果切换（3号）');
                    return;
                }
                if (e.fileName === '机器人巡检（3号）') {
                    if (!_this.getNode('patrolSpecialEffects'))
                        return;
                    _this.getNode('patrolSpecialEffects').getChildAt(0).a('isRunning', false);
                    player.play(g3d, '结果切换（3号）');
                    player.playBackward(g3d, '巡检机器人变换');
                    return;
                }
                if (_this.patrols.indexOf(e.fileName) > 0) {
                    if (!_this.getNode('patrolSpecialEffects'))
                        return;
                    var i = _this.patrols.indexOf(e.fileName);
                    _this.getNode('patrolSpecialEffects').getChildAt(i).a('isRunning', false);
                    player.play(g3d, '结果切换' + e.fileName.substring(5));
                    return;
                }
                if (e.fileName.substring(0, 4) === "结果切换" && _this.patrols.indexOf('机器人巡检' + e.fileName.substring(4)) > 0) {
                    setTimeout(function () {
                        player.playBackward(g3d, e.fileName);
                    }, util_1.random(3e3, 6e3));
                    return;
                }
                if (e.fileName === "变化01") {
                    _this.patrols.forEach(function (d, i) {
                        setTimeout(function () {
                            if (i > 0) {
                                _this.player.playBackward(g3d, '结果切换' + d.substring(5));
                            }
                            else {
                                _this.player.play(g3d, d);
                            }
                        }, util_1.random(3e3, 6e3));
                    });
                    _this.playAnim();
                    return;
                }
                if (e.fileName === "漫游03") {
                    _this.restCamera();
                    return;
                }
            }
            if (e.type === "backwardEnd") {
                if (e.fileName === "巡检机器人变换") {
                    setTimeout(function () {
                        player.play(g3d, '巡检机器人变换');
                    }, util_1.random(3e3, 6e3));
                    return;
                }
                if (e.fileName === "结果切换（3号）") {
                    _this.getNode('patrolSpecialEffects').getChildAt(0).a('isRunning', true);
                    return;
                }
                if (e.fileName.substring(0, 4) === "结果切换" && _this.patrols.indexOf('机器人巡检' + e.fileName.substring(4)) > 0) {
                    var i = _this.patrols.indexOf('机器人巡检' + e.fileName.substring(4));
                    _this.getNode('patrolSpecialEffects').getChildAt(i).a('isRunning', true);
                    player.play(g3d, '机器人巡检' + e.fileName.substring(4));
                    return;
                }
            }
        });
        NotifierManager_1.default.add('leaveStation', function () {
            _this.isInit = true;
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
    SeaBoosterStationGIS3d.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
        var view = this.view;
        var dm = this.dm;
        var tag = data ? data.getTag() : undefined;
        var displayName = data ? data.getDisplayName() : undefined;
        var parent = data ? data.getParent() : undefined;
        var parentDisplayName = parent ? parent.getDisplayName() : undefined;
        // if (kind === 'clickData') {
        //     console.log(data)
        // }
        if (kind === 'onDown') {
            if (parentDisplayName && parentDisplayName.indexOf('机器人巡检') > -1) {
                NotifierManager_1.default.fire('quitInspectionGray', false);
                this.g3d.flyTo(parent.getChildAt(0), {
                    distance: 35,
                    direction: [-0.0242269371580115, 0.3418989137851196, 0.9394243919914456]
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
    SeaBoosterStationGIS3d.prototype.handlePropertyChange = function (e) {
        _super.prototype.handlePropertyChange.call(this, e);
        var _a = this, dm = _a.dm, view = _a.view;
        if (e.property === 'eye' && !this.keepEyeNode) {
            this.getNode('floor') && this.getNode('floor').s('shape3d.top.uv.rotation', this.getNode('floor').s('shape3d.top.uv.rotation') + 0.01);
        }
    };
    SeaBoosterStationGIS3d.prototype.handleDataPropertyChangeListener = function (e) {
        _super.prototype.handleDataPropertyChangeListener.call(this, e);
        var property = e.property, data = e.data;
        var tag = data ? data.getTag() : undefined;
        var displayName = data ? data.getDisplayName() : undefined;
        var parent = data ? data.getParent() : undefined;
        var parentDisplayName = parent ? parent.getDisplayName() : undefined;
        if (property === "position") {
            if (parentDisplayName && parentDisplayName.indexOf('机器人巡检') > -1) {
                if (this.keepEyeNode) {
                    this.g3d.flyTo(this.keepEyeNode, {
                        distance: 35,
                        direction: [-0.0242269371580115, 0.3418989137851196, 0.9394243919914456]
                    });
                }
            }
        }
    };
    SeaBoosterStationGIS3d.prototype.onPostDeserialize = function (json, dm, view, list) {
        var _this = this;
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        // view.setSkyBox(dm.getDataByTag('sky'));
        // view.setFogDisabled(true);
        if (!this.isInit)
            this.player.setCurrentFrame(view, '变化01', null, 200);
        // console.log(this.isInit)
        this.restCamera(function () {
            if (_this.isInit) {
                _this.isInit = false;
                setTimeout(function () {
                    _this.player.play(view, '变化01');
                }, 1e3);
            }
            else {
                _this.patrols.forEach(function (d, i) {
                    setTimeout(function () {
                        if (i > 0) {
                            _this.player.playBackward(view, '结果切换' + d.substring(5));
                        }
                        else {
                            _this.player.play(view, d);
                        }
                    }, util_1.random(3e3, 6e3));
                });
                _this.playAnim();
            }
        });
    };
    SeaBoosterStationGIS3d.prototype.restCamera = function (callBack) {
        this.g3d.moveCamera(this.initCamera.eye, this.initCamera.center, {
            duration: 2000,
            finishFunc: function () {
                callBack && callBack();
            }
        });
    };
    SeaBoosterStationGIS3d.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaBoosterStationGIS3d.prototype.playAnim = function () {
        var _this = this;
        var view = this.view, patrolSpecialEffects = this.getNode('patrolSpecialEffects');
        var config = {
            duration: 2e3,
            easing: Easing_1.default.easeNone,
            action: function (v, t) {
                if (patrolSpecialEffects)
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
    SeaBoosterStationGIS3d.prototype.onTearDown = function () {
        this.player.removeAll(this.view);
        this._playAnim && this._playAnim.pause();
        this.keepEyeNode = null;
        _super.prototype.onTearDown.call(this);
    };
    return SeaBoosterStationGIS3d;
}(View_1.default));
exports.default = SeaBoosterStationGIS3d;
