"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sameinteractive = void 0;
var NotifierManager_1 = require("../../../util/NotifierManager");
var constant_1 = require("../../../util/constant");
var util_1 = require("../../../util/util");
var player_1 = require("../../../util/player");
exports.sameinteractive = function (e) {
    var kind = e.kind, data = e.data, type = e.type;
    var displayName = data ? data.getDisplayName() : undefined, parent = data ? data.getParent() : undefined, tag = data ? data.getTag() : undefined, parentTag = parent ? parent.getTag() : undefined;
    var view = this.view;
    if (kind === 'clickData') {
        if (tag === "changeWater") {
            NotifierManager_1.default.fire('changeWater', true);
            return;
        }
        if (parentTag === 'weatherButtons') {
            this.getNode('weatherImg').s('2d.visible', displayName === "雨天");
            player_1.default.remove('下雨');
            // console.log(displayName)
            if (displayName === '晴天') {
                data.a('dayType', data.a('dayType') === '黑夜' ? '白天' : '黑夜');
                if (data.a('dayType') === '白天') {
                    NotifierManager_1.default.fire('setSunnyDay', true);
                    NotifierManager_1.default.fire('setDay', true);
                }
                else {
                    NotifierManager_1.default.fire('setNightDay', true);
                }
            }
            else if (displayName === "多云") {
                // console.log(12345)
                NotifierManager_1.default.fire('setOvercastDay', true);
                this.dm.getDataByTag('晴天').a('dayType', '白天');
            }
            else if (displayName === "雨天") {
                player_1.default.play(view, '下雨', null, '下雨');
                NotifierManager_1.default.fire('setOvercastDay', true);
                this.dm.getDataByTag('晴天').a('dayType', '白天');
            }
            return;
        }
        if (parentTag === "change2Dbuttons") {
            var datas = {
                roamBtn: {
                    style: ht.Default.clone(this.dm.getDataByTag('roamBtn').getStyleMap()),
                    attr: ht.Default.clone(this.dm.getDataByTag('roamBtn').getAttrObject())
                },
                pauseBtn: {
                    style: ht.Default.clone(this.dm.getDataByTag('pauseBtn').getStyleMap()),
                    attr: ht.Default.clone(this.dm.getDataByTag('pauseBtn').getAttrObject())
                },
                stopBtn: {
                    style: ht.Default.clone(this.dm.getDataByTag('stopBtn').getStyleMap()),
                    attr: ht.Default.clone(this.dm.getDataByTag('stopBtn').getAttrObject())
                },
                initBtn: {
                    style: ht.Default.clone(this.dm.getDataByTag('initBtn').getStyleMap()),
                    attr: ht.Default.clone(this.dm.getDataByTag('initBtn').getAttrObject())
                },
                animName: this.animName
            };
            if (displayName === "安全管理按钮") {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaSafe2D');
            }
            else if (displayName === "生产管理") {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaProduction2D');
            }
            else if (displayName === "施工管理") {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaConstruction2D');
            }
            else if (displayName === "gis室") {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaBoosterStation2D');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'seaBoosterStationGIS3d');
                NotifierManager_1.default.fire('currtSea3d', 'seaBoosterStationGIS3d');
            }
            if (displayName !== "gis室") {
                NotifierManager_1.default.fire('changeButtonsState', datas);
            }
            return;
        }
        if (parentTag === "bottomButtons") {
            if (data.s('2d.gray'))
                return;
            if (displayName === "漫游动画") {
                this.dm.getDataByTag('pauseBtn').s('2d.gray', false);
                this.dm.getDataByTag('stopBtn').s('2d.gray', false);
                data.s('2d.gray', true);
                this.dm.getDataByTag('initBtn').s('2d.gray', true);
                this.isDoAnim = true;
                this.animName = '漫游';
                NotifierManager_1.default.fire('doSeaFans3DAinm', {
                    animName: this.animName,
                    type: 'beign'
                });
                return;
            }
            if (displayName === "暂停动画") {
                var isAnim = false;
                if (data.a('text').indexOf('暂停') > -1) {
                    isAnim = false;
                }
                else {
                    isAnim = true;
                }
                data.a('text', isAnim ? '暂停动画' : '继续动画');
                NotifierManager_1.default.fire('doSeaFans3DAinm', {
                    animName: this.animName,
                    type: 'pause',
                    isAnim: isAnim
                });
                return;
            }
            if (displayName === "停止动画") {
                this.dm.getDataByTag('pauseBtn').s('2d.gray', true);
                data.s('2d.gray', true);
                this.dm.getDataByTag('roamBtn').s('2d.gray', false);
                this.dm.getDataByTag('initBtn').s('2d.gray', false);
                this.dm.getDataByTag('pauseBtn').a('text', '暂停动画');
                this.isDoAnim = false;
                NotifierManager_1.default.fire('doSeaFans3DAinm', {
                    animName: this.animName,
                    type: 'stop'
                });
                return;
            }
            if (displayName === "初始视角") {
                NotifierManager_1.default.fire('doSeaFans3DAinm', {
                    type: 'reset'
                });
                return;
            }
        }
        if (tag === "switchSymbolAnim") {
            util_1.isDoSymbolAnim = !util_1.isDoSymbolAnim;
            if (util_1.isDoSymbolAnim) {
                player_1.default.playSymbol(view, '循环', null);
                player_1.default.playSymbol(view, '光点');
            }
            else {
                player_1.default.removeSymbolAnimation();
            }
        }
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
