"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.samePostDeserialize = exports.sameinteractive = void 0;
var NotifierManager_1 = require("../../../util/NotifierManager");
var constant_1 = require("../../../util/constant");
var player_1 = require("../../../util/player");
var config_1 = require("../../../config/config");
exports.sameinteractive = function (e) {
    var _a, _b, _c, _d, _e, _f, _g;
    var kind = e.kind, data = e.data, type = e.type;
    var displayName = data ? data.getDisplayName() : undefined, parent = data ? data.getParent() : undefined, tag = data ? data.getTag() : undefined, parentTag = parent ? parent.getTag() : undefined;
    var _h = this, view = _h.view, dm = _h.dm;
    if (kind === 'clickData') {
        if (config_1.default.fanSplit === 'on' || ((_a = dm.getDataByTag('发电工艺')) === null || _a === void 0 ? void 0 : _a.s('state')) === '选中') {
        }
        else {
            if (parentTag === "change2Dbuttons") {
                player_1.default.removeAll(this.view);
                player_1.default.removeSymbolAnimation();
                if (displayName === "监测") {
                    NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaFanMonitor2D');
                }
                else if (displayName === "生产管理") {
                    NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaFanProduction2D');
                }
                else if (displayName === "消防监测") {
                    NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaFanFire2D');
                }
            }
        }
    }
    else if (kind === 'onEnter' && type === 'data') {
        if ((parent && parent.getTag() === 'change2Dbuttons') || tag === '开启数据刷新') {
            data.s('state', '移动');
        }
    }
    else if (kind === 'onLeave' && type === 'data') {
        if ((parent && parent.getTag() === 'change2Dbuttons') || tag === '开启数据刷新') {
            data.s('state', '默认');
        }
    }
    else if (kind === 'onDown' && type === 'data') {
        var state_1 = data.s('state');
        if (tag === '风机启停') {
            data.s('state', state_1 === '选中' ? '默认' : '选中');
            if (state_1 === '选中') {
                NotifierManager_1.default.fire('fanState', 'off');
                data.s('2d.gray', true);
            }
            else {
                NotifierManager_1.default.fire('fanState', 'on');
                data.s('2d.gray', false);
            }
        }
        else if (tag === '线框模式') {
            if (config_1.default.fanSplit === 'on' || ((_b = dm.getDataByTag('发电工艺')) === null || _b === void 0 ? void 0 : _b.s('state')) === '选中') {
                return;
            }
            data.s('state', state_1 === '选中' ? '默认' : '选中');
            if (state_1 === '选中') {
                NotifierManager_1.default.fire('wfState', 'off');
                data.s('2d.gray', true);
                (_c = this.dm.getDataByTag('发电工艺')) === null || _c === void 0 ? void 0 : _c.s('2d.visible', false);
                (_d = this.dm.getDataByTag('爆炸效果')) === null || _d === void 0 ? void 0 : _d.s('2d.visible', false);
            }
            else {
                NotifierManager_1.default.fire('wfState', 'on');
                data.s('2d.gray', false);
                (_e = this.dm.getDataByTag('发电工艺')) === null || _e === void 0 ? void 0 : _e.s('2d.visible', true);
                (_f = this.dm.getDataByTag('爆炸效果')) === null || _f === void 0 ? void 0 : _f.s('2d.visible', true);
            }
        }
        else if (tag === '机舱视角') {
            data.s('state', '选中');
            data.s('2d.gray', false);
            NotifierManager_1.default.fire('engineRoomCamera', function () {
                data.s('state', state_1 === '默认');
                data.s('2d.gray', true);
            });
        }
        else if (tag === '塔基内视角') {
            data.s('state', '选中');
            data.s('2d.gray', false);
            NotifierManager_1.default.fire('towerBaseCamera', function () {
                data.s('state', state_1 === '默认');
                data.s('2d.gray', true);
            });
        }
        else if (tag === '初始视角') {
            data.s('state', '选中');
            data.s('2d.gray', false);
            NotifierManager_1.default.fire('defaultCamera', function () {
                data.s('state', state_1 === '默认');
                data.s('2d.gray', true);
            });
        }
        else if (tag === '发电工艺') {
            if (config_1.default.fanSplit === 'on') {
                return;
            }
            data.s('state', state_1 === '选中' ? '默认' : '选中');
            if (state_1 === '选中') {
                NotifierManager_1.default.fire('powerProcess', 'off');
                data.s('2d.gray', true);
            }
            else {
                NotifierManager_1.default.fire('powerProcess', 'on');
                data.s('2d.gray', false);
            }
        }
        else if (tag === '爆炸效果') {
            if (((_g = dm.getDataByTag('发电工艺')) === null || _g === void 0 ? void 0 : _g.s('state')) === '选中') {
                return;
            }
            data.s('state', state_1 === '选中' ? '默认' : '选中');
            if (state_1 === '选中') {
                NotifierManager_1.default.fire('fanSplit', 'off');
                data.s('2d.gray', true);
            }
            else {
                NotifierManager_1.default.fire('fanSplit', 'on');
                data.s('2d.gray', false);
            }
        }
        else if (tag === 'back') {
            player_1.default.removeAll(this.view);
            player_1.default.removeAll(ht.animationplayer.g3d);
            player_1.default.removeSymbolAnimation();
            ht.animationplayer.player3d.getPlayer().removeAll(ht.animationplayer.g3d);
            if (config_1.default.from === '海上') {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaProduction2D');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'seaFans3D');
            }
            else {
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'fanDark2d');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'fan3d');
            }
        }
        else if (tag === '开启数据刷新') {
            if (!data.s('2d.gray')) {
                data.s('2d.gray', true);
                config_1.default.update2d = false;
            }
            else {
                data.s('2d.gray', false);
                config_1.default.update2d = true;
            }
            if (config_1.default.update2d) {
                player_1.default.setSymbolRepeat(this.view, '循环', true);
                player_1.default.playSymbol(view, '循环', null);
            }
            else {
                player_1.default.removeSymbolAnimation();
                player_1.default.setSymbolCurrentFrame(view, '循环', null, 0);
            }
        }
    }
};
exports.samePostDeserialize = function (json, dm, view, list) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t;
    if (config_1.default.from === '陆上') {
        dm.getDataByTag('change2Dbuttons').getChildren().each(function (e) {
            if (e.getDisplayName() === "监测") {
                e.s('2d.visible', false);
            }
        });
        (_a = dm.getDataByTag('fanBase')) === null || _a === void 0 ? void 0 : _a.a({
            '1645605027284396.text2': '风力发电机',
            '1645605027285796.ctext': 'Hightopo-风电'
        });
    }
    (_b = dm.getDataByTag('风机启停')) === null || _b === void 0 ? void 0 : _b.s('state', config_1.default['fanState'] === 'on' ? '选中' : '默认');
    (_c = dm.getDataByTag('线框模式')) === null || _c === void 0 ? void 0 : _c.s('state', config_1.default['wfState'] === 'on' ? '选中' : '默认');
    (_d = dm.getDataByTag('发电工艺')) === null || _d === void 0 ? void 0 : _d.s('state', config_1.default['powerProcess'] === 'on' ? '选中' : '默认');
    (_e = dm.getDataByTag('风机启停')) === null || _e === void 0 ? void 0 : _e.s('2d.gray', config_1.default['fanState'] === 'on' ? false : true);
    (_f = dm.getDataByTag('线框模式')) === null || _f === void 0 ? void 0 : _f.s('2d.gray', config_1.default['wfState'] === 'on' ? false : true);
    (_g = dm.getDataByTag('发电工艺')) === null || _g === void 0 ? void 0 : _g.s('2d.gray', config_1.default['powerProcess'] === 'on' ? false : true);
    (_h = dm.getDataByTag('爆炸效果')) === null || _h === void 0 ? void 0 : _h.s('state', config_1.default['fanSplit'] === 'on' ? '选中' : '默认');
    (_j = dm.getDataByTag('爆炸效果')) === null || _j === void 0 ? void 0 : _j.s('2d.gray', config_1.default['fanSplit'] === 'on' ? false : true);
    (_k = dm.getDataByTag('开启数据刷新')) === null || _k === void 0 ? void 0 : _k.s('2d.gray', !config_1.default['update2d']);
    (_l = dm.getDataByTag('机舱视角')) === null || _l === void 0 ? void 0 : _l.s('2d.gray', true);
    (_m = dm.getDataByTag('塔基内视角')) === null || _m === void 0 ? void 0 : _m.s('2d.gray', true);
    (_o = dm.getDataByTag('初始视角')) === null || _o === void 0 ? void 0 : _o.s('2d.gray', true);
    var source = Object.values(config_1.default.fanList).map(function (e) {
        return {
            value: e.code,
            label: e.name
        };
    });
    var index = 0;
    source.forEach(function (e, i) {
        if (e.label === config_1.default.fanName) {
            index = i;
        }
    });
    (_p = dm.getDataByTag('fanList')) === null || _p === void 0 ? void 0 : _p.a('ht.selectedIndex', [index]);
    (_q = dm.getDataByTag('fanList')) === null || _q === void 0 ? void 0 : _q.a('ht.dataSource', source);
    (_r = dm.getDataByTag('fanPart')) === null || _r === void 0 ? void 0 : _r.a('ht.dataSource', source);
    (_s = dm.getDataByTag('fanPart')) === null || _s === void 0 ? void 0 : _s.a('ht.selectedIndex', [index]);
    (_t = dm.getDataByTag('fanM')) === null || _t === void 0 ? void 0 : _t.a('1645170530918943.code', config_1.default.fanName);
};
