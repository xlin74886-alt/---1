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
var constant_1 = require("../../../util/constant");
var player_1 = require("../../../util/player");
var util_1 = require("../../../util/util");
var config_1 = require("../../../config/config");
var SeaFans3D = /** @class */ (function (_super) {
    __extends(SeaFans3D, _super);
    function SeaFans3D(g3d) {
        var _this = _super.call(this, g3d) || this;
        _this.initCamera = {
            eye: [-239.99555746244738, 252.78185885328605, 4217.517770497842],
            center: [-507.7030716281714, 119.98084339438797, 3800.4206092209392]
        };
        _this.submarineCablePaneShow = false;
        _this.collectorCircuitShow = false;
        _this.isMoveCamera = true;
        _this.isDoubleData = false;
        _this.isInit = true;
        _this.showPane = true;
        _this.stateDay = 'day';
        _this.g3d = g3d;
        _this.url = 'scenes/tenant/demo_WindEnergy/海上风机/海上风机.json';
        _this.key = 'seaFans3D';
        NotifierManager_1.default.add('setOvercastDay', _this.setOvercastDay, _this);
        NotifierManager_1.default.add('setSunnyDay', _this.setSunnyDay, _this);
        NotifierManager_1.default.add('setNightDay', _this.setNightDay, _this);
        NotifierManager_1.default.add('setDay', _this.setDay, _this);
        var notifier = player_1.default.getNotifier();
        notifier.add(function (e) {
            if (e.type === "play") {
                if (e.fileName === '漫游') {
                    _this.showPane = false;
                }
            }
            else if (e.type === "end") {
                if (e.fileName === '漫游') {
                    _this.showPane = true;
                    _this.restCamera();
                }
            }
            else if (e.type === "backwardEnd") {
                if (e.fileName === "作业船运动") {
                    setTimeout(function () {
                        player_1.default.playBackward(g3d, '作业船运动');
                    }, 1e3);
                }
            }
        });
        NotifierManager_1.default.add('doSeaFans3DAinm', function (key) {
            if (key.type === "beign") {
                _this.isMoveCamera = true;
                player_1.default.play(g3d, key.animName, null, key.animName);
                player_1.default.addEvent(key.animName, function () {
                    _this.isMoveCamera = false;
                    _this.restCamera();
                });
            }
            else if (key.type === "pause") {
                if (key.isAnim) {
                    player_1.default.resume(key.animName);
                }
                else {
                    player_1.default.pause(key.animName);
                }
            }
            else if (key.type === "stop") {
                // console.log(12345)
                _this.isMoveCamera = false;
                player_1.default.pause(key.animName);
                player_1.default.remove(key.animName);
                _this.showPane = true;
                _this.restCamera();
            }
            else if (key.type === "reset") {
                _this.restCamera();
            }
        });
        NotifierManager_1.default.add('changeWater', function (key) {
            _this.waterShader.changeWater();
        });
        return _this;
    }
    SeaFans3D.prototype.onPostDeserialize = function (json, dm, view, list) {
        var _this = this;
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        if (ht.Default.setShader) {
            this.waterShader = new WaterShader(view);
            this.waterShader.create();
            dm.setBackground('gray');
        }
        player_1.default.play(view, '风机');
        this.isInit = true;
        this.restCamera(function () {
            player_1.default.play(view, '渔船航线');
            player_1.default.play(view, '作业船运动');
            _this.isInit = false;
        });
        view.setVisibleFunc(function (data) {
            if (data.getParent() && data.getParent().getDisplayName().indexOf('风机') > -1 && data.s('shape3d.image') === "symbols/tenant/demo_WindEnergy/2D/弹窗/风机编号写实.json") {
                return _this.showPane;
            }
            return data.s('3d.visible');
        });
    };
    SeaFans3D.prototype.handleInteractive = function (e) {
        var _this = this;
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
        var view = this.view;
        var dm = this.dm;
        var tag = data ? data.getTag() : undefined;
        var displayName = data ? data.getDisplayName() : undefined;
        var parent = data ? data.getParent() : undefined;
        if (kind === "onClick") {
            if (parent && parent.getTag() === "海缆") {
                // if (this.prevFanNo) {
                //     player.playBackward(view, '面板出现1', null, '面板出现1')
                //     player.addEvent('面板出现1', () => {
                //         this.prevFanNo.s('3d.visible', true)
                //         this.prevFanNo = null;
                //     })
                // }
                if (displayName === "海缆") {
                    NotifierManager_1.default.fire('showPane', {
                        'key': 'collectorCircuit',
                        'temp': (20 + util_1.random(-2, 2)).toFixed(2)
                    });
                    // if (this.submarineCablePaneShow) {
                    //     this.submarineCablePaneShow = false
                    //     player.playBackward(view, '海缆面板')
                    // }
                    // if (!this.collectorCircuitShow)
                    //     player.play(view, '集电线路')
                    // this.getNode('collectorCircuit').a('temp', (20 + random(-2, 2)).toFixed(2))
                    // view.invalidateCachedTexture(this.getNode('collectorCircuit'))
                    // this.getNode('collectorCircuit').p3(view.getHitPosition(e.event)[0], 90, view.getHitPosition(e.event)[2]);
                    // view.flyTo(this.getNode('collectorCircuit'), {
                    //     animation: true,
                    //     distance: 500
                    // })
                    // this.collectorCircuitShow = true
                }
                else {
                    NotifierManager_1.default.fire('showPane', {
                        'key': 'submarineCablePane',
                        'ht.shadowColor': data.s('body.color') ? data.s('body.color') : '#fff',
                        'name': 'Hightopo ' + data.getDisplayName()
                    });
                    // if (this.collectorCircuitShow) {
                    //     this.collectorCircuitShow = false
                    //     player.playBackward(view, '集电线路')
                    // }
                    // if (!this.submarineCablePaneShow)
                    //     player.play(view, '海缆面板')
                    // // this.getNode('submarineCablePane').p3(data.a('p3'));
                    // this.getNode('submarineCablePane').p3(view.getHitPosition(e.event)[0], 90, view.getHitPosition(e.event)[2]);
                    // this.getNode('submarineCablePane').a({
                    //     'ht.shadowColor': data.s('body.color') ? data.s('body.color') : '#fff',
                    //     'name': 'Hightopo ' + data.getDisplayName()
                    // })
                    // view.invalidateCachedTexture(this.getNode('submarineCablePane'))
                    // view.flyTo(this.getNode('submarineCablePane'), {
                    //     animation: true,
                    //     distance: 300
                    // })
                    // this.submarineCablePaneShow = true
                }
            }
            if (parent && parent.getParent() && parent.getParent().getTag() === 'fans') {
                if (this.prevFanNo) {
                    this.prevFanNo.s('3d.visible', true);
                }
                if (this.submarineCablePaneShow) {
                    this.submarineCablePaneShow = false;
                    player_1.default.playBackward(view, '海缆面板');
                }
                if (this.collectorCircuitShow) {
                    this.collectorCircuitShow = false;
                    player_1.default.playBackward(view, '集电线路');
                }
                var fanStatePane = dm.getDataByTag('fanStatePane');
                fanStatePane.p3(parent.p3());
                this.prevFanNo = parent.getChildAt(2);
                this.prevFanNo.s('3d.visible', false);
                var value1 = void 0;
                switch (parent.getDisplayName().replace('风机', '')) {
                    case '待机':
                        value1 = util_1.random(-200, 1000).toFixed(1);
                        break;
                    case '':
                        value1 = util_1.random(1000, 1200).toFixed(1);
                        break;
                    default:
                        value1 = 0;
                }
                fanStatePane.a({
                    'state': parent.getDisplayName().replace('风机', '') ? parent.getDisplayName().replace('风机', '') : '并网',
                    'state.shadowColor': this.prevFanNo.s('body.color') || '#fff',
                    'fanNo': this.prevFanNo.a('text'),
                    'value1': value1,
                    'value2': util_1.random(10000, 30000).toFixed(1),
                    'value3': util_1.random(1, 5).toFixed(1)
                });
                view.invalidateCachedTexture(fanStatePane);
                player_1.default.play(view, '面板出现1', null, '面板出现1');
                view.flyTo(parent, {
                    animation: true,
                    distance: 300
                });
                return;
            }
        }
        if (kind === 'onDoubleClick') {
            this.isDoubleData = true;
            setTimeout(function () {
                _this.isDoubleData = false;
            }, 500);
            if (tag === '集控中心Icon') {
                view.moveCamera([-2116.02679, 97.90292, 1587.73532], [-2082.31789, 34.36628, 1470.0662], true);
                return;
            }
            if (tag === "升压站Icon") {
                view.moveCamera([-1603.2482514788912, 78.0714518242061, 2620.629482856476], [-1547.253809879755, 34.36627949017392, 2658.7896287974286], true);
                return;
            }
            if (parent && parent.getTag() === "升压站") {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaBoosterStation2D');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'SeaBoosterStationfloor23D');
                NotifierManager_1.default.fire('currtSea3d', 'SeaBoosterStationfloor23D');
                return;
            }
            if (tag === "GIS室") {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaBoosterStation2D');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'seaBoosterStationGIS3d');
                NotifierManager_1.default.fire('currtSea3d', 'seaBoosterStationGIS3d');
                return;
            }
            if (parent && parent.getParent() && parent.getParent().getTag() === 'fans') {
                config_1.default.fanName = parent.getChildAt(2).a('text');
                config_1.default.stateName = parent.getDisplayName().replace('风机', '') ? parent.getDisplayName().replace('风机', '') : '并网';
                config_1.default.fanColor = parent.getChildAt(2).s('body.color') || null;
                config_1.default.from = '海上';
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'seaFan3D');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaFanProduction2D');
                return;
            }
        }
        if (kind === "doubleClickBackground") {
            if (this.isDoubleData)
                return;
            if (this.prevFanNo) {
                player_1.default.playBackward(view, '面板出现1', null, '面板出现1');
                player_1.default.addEvent('面板出现1', function () {
                    _this.prevFanNo.s('3d.visible', true);
                    _this.prevFanNo = null;
                });
            }
            // if (this.submarineCablePaneShow) {
            //     this.submarineCablePaneShow = false
            //     player.playBackward(view, '海缆面板')
            // }
            // if (this.collectorCircuitShow) {
            //     this.collectorCircuitShow = false
            //     player.playBackward(view, '集电线路')
            // }
            this.restCamera();
        }
        if (kind === 'onEnter' && type === 'data') {
            if (parent && parent.getTag() === 'change2Dbuttons') {
                data.s('state', '移动');
            }
            return;
        }
        if (kind === 'onLeave' && type === 'data') {
            if (parent && parent.getTag() === 'change2Dbuttons') {
                data.s('state', '默认');
            }
            return;
        }
    };
    SeaFans3D.prototype.setOvercastDay = function () {
        if (this.stateDay === 'night') {
            player_1.default.remove('顶灯闪烁');
            player_1.default.setCurrentFrame(this.view, '顶灯出现', null, 0);
        }
        this.stateDay = 'day';
        this.waterShader.overcastDay();
    };
    SeaFans3D.prototype.setSunnyDay = function () {
        if (this.stateDay === 'night') {
            player_1.default.remove('顶灯闪烁');
            player_1.default.setCurrentFrame(this.view, '顶灯出现', null, 0);
        }
        this.stateDay = 'day';
        this.waterShader.sunnyDay();
    };
    SeaFans3D.prototype.setNightDay = function () {
        var _this = this;
        player_1.default.play(this.view, '顶灯出现', null, '顶灯出现');
        player_1.default.addEvent('顶灯出现', function () {
            player_1.default.play(_this.view, '顶灯闪烁');
        });
        this.stateDay = 'night';
        this.waterShader.night();
    };
    SeaFans3D.prototype.setDay = function () {
        if (this.stateDay === 'night') {
            player_1.default.remove('顶灯闪烁');
            player_1.default.setCurrentFrame(this.view, '顶灯出现', null, 0);
        }
        this.stateDay = 'day';
        this.waterShader.day();
    };
    SeaFans3D.prototype.handlePropertyChange = function (e) {
        var _this = this;
        _super.prototype.handlePropertyChange.call(this, e);
        // this.waterShader.waterSim.getWater()
        var _a = this, dm = _a.dm, view = _a.view, newValue = e.newValue;
        if (e.property === 'eye') {
            var eyeP = new ht.Math.Vector3(newValue), centerP = new ht.Math.Vector3(this.initCamera.center), distance = eyeP.distanceTo(centerP);
            if (distance >= 14160) {
                var curvePoint = centerP.add(eyeP.sub(centerP).setLength(14160)).toArray();
                e.newValue[0] = curvePoint[0];
                e.newValue[1] = curvePoint[1];
                e.newValue[2] = curvePoint[2];
            }
            // if (2444 <= distance && distance <= 14160 && !this.isInit) {
            // console.log(distance)
            if (300 < distance && distance < 2444 && !this.isInit) {
                // this.waterShader && this.waterShader.waterSim &&  this.waterShader.waterSim.getWater().setTiling(30 + 500 * (1 - (distance - 2444) / (14160 - 2444)))
                // console.log(600 - 570 * ((distance - 300) / (2444 - 300)))
                this.waterShader && this.waterShader.waterSim && this.waterShader.waterSim.getWater().setTiling(600 - 570 * ((distance - 300) / (2444 - 300)));
            }
        }
        if ((e.property === 'eye' || e.property === 'center')) {
            if (!this.waterShader || !this.waterShader.water || dm.getDatas().indexOf(this.waterShader.water) === -1)
                return;
            this.waterShader._anim && this.waterShader.stopWaterAnim();
            this.waterShader.water.update();
            this._waterAniGoOn && clearTimeout(this._waterAniGoOn);
            this._waterAniGoOn = setTimeout(function () {
                _this.waterShader.startWaterAnim();
            }, 30);
        }
    };
    SeaFans3D.prototype.handleDataPropertyChangeListener = function (e) {
        _super.prototype.handleDataPropertyChangeListener.call(this, e);
        var property = e.property, data = e.data;
        var tag = data ? data.getTag() : undefined;
        var displayName = data ? data.getDisplayName() : undefined;
        var parent = data ? data.getParent() : undefined;
        if (property === "position") {
            if (parent && parent.getTag() === 'ships') {
                if (ht.Default.intersectsRect(this.getNode('electricFence').getRect(), data.getRect()) && !this.currtShip) {
                    player_1.default.play(this.g3d, '电子围栏闯入', null, '电子围栏闯入');
                    this.currtShip = data;
                }
                if (this.currtShip && !ht.Default.intersectsRect(this.getNode('electricFence').getRect(), this.currtShip.getRect())) {
                    this.currtShip = null;
                    player_1.default.remove('电子围栏闯入');
                    player_1.default.setCurrentFrame(this.g3d, '电子围栏闯入', null, 0);
                }
                if (ht.Default.intersectsRect(this.getNode('electricFence').getRect(), data.getRect())) {
                    data.getChildAt(0).s('body.color', 'rgb(255,80,80)');
                }
                else {
                    data.getChildAt(0).s('body.color', null);
                }
            }
        }
    };
    SeaFans3D.prototype.restCamera = function (callBack) {
        this.g3d.moveCamera(this.initCamera.eye, this.initCamera.center, {
            duration: 2000,
            finishFunc: function () {
                callBack && callBack();
            }
        });
    };
    SeaFans3D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaFans3D.prototype.onTearDown = function () {
        this.prevFanNo = null;
        this.submarineCablePaneShow = false;
        player_1.default.removeAll(this.view);
        this.waterShader && this.waterShader.destroy();
        this.view.setVisibleFunc(function (data) {
            return data.s('3d.visible');
        });
        _super.prototype.onTearDown.call(this);
    };
    return SeaFans3D;
}(View_1.default));
exports.default = SeaFans3D;
