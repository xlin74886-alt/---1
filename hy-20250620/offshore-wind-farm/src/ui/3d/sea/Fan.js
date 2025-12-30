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
var util_1 = require("./../../../util/util");
var View_1 = require("../../View");
var NotifierManager_1 = require("../../../util/NotifierManager");
var player_1 = require("../../../util/player");
var Anim_1 = require("../../../util/Anim");
var config_1 = require("../../../config/config");
var land = {
    "G1001": {
        "name": "G1001",
        "code": "G1001",
        "datetime": "2017/6/30 04:44:36",
        "stateName": "维护"
    },
    "G1002": {
        "name": "G1002",
        "code": "G1002",
        "datetime": "2017/9/17 20:23:07",
        "stateName": "并网"
    },
    "G1003": {
        "name": "G1003",
        "code": "G1003",
        "datetime": "2020/7/8 02:49:08",
        "stateName": "停机"
    },
    "G1004": {
        "name": "G1004",
        "code": "G1004",
        "datetime": "2018/5/26 05:05:02",
        "stateName": "并网"
    },
    "G1005": {
        "name": "G1005",
        "code": "G1005",
        "datetime": "2017/5/23 15:38:28",
        "stateName": "并网"
    },
    "G1006": {
        "name": "G1006",
        "code": "G1006",
        "datetime": "2021/7/22 22:00:20",
        "stateName": "并网"
    },
    "G1007": {
        "name": "G1007",
        "code": "G1007",
        "datetime": "2021/11/30 15:22:13",
        "stateName": "停机"
    },
    "G1008": {
        "name": "G1008",
        "code": "G1008",
        "datetime": "2021/1/24 10:59:44",
        "stateName": "离线"
    },
    "G1009": {
        "name": "G1009",
        "code": "G1009",
        "datetime": "2017/4/15 16:57:24",
        "stateName": "并网"
    },
    "G1010": {
        "name": "G1010",
        "code": "G1010",
        "datetime": "2017/5/14 12:08:08",
        "stateName": "并网"
    },
    "G1011": {
        "name": "G1011",
        "code": "G1011",
        "datetime": "2018/8/3 20:57:19",
        "stateName": "并网"
    },
    "G1012": {
        "name": "G1012",
        "code": "G1012",
        "datetime": "2020/3/29 19:04:38",
        "stateName": "离线"
    },
    "G1013": {
        "name": "G1013",
        "code": "G1013",
        "datetime": "2018/2/28 19:56:42",
        "stateName": "并网"
    },
    "G1014": {
        "name": "G1014",
        "code": "G1014",
        "datetime": "2017/12/7 13:26:09",
        "stateName": "并网"
    },
    "G1015": {
        "name": "G1015",
        "code": "G1015",
        "datetime": "2017/10/13 03:37:55",
        "stateName": "并网"
    },
    "G1016": {
        "name": "G1016",
        "code": "G1016",
        "datetime": "2017/12/30 09:33:15",
        "stateName": "并网"
    },
    "G1017": {
        "name": "G1017",
        "code": "G1017",
        "datetime": "2020/8/10 23:01:24",
        "stateName": "并网"
    },
    "G1018": {
        "name": "G1018",
        "code": "G1018",
        "datetime": "2017/4/26 18:54:11",
        "stateName": "并网"
    },
    "G1019": {
        "name": "G1019",
        "code": "G1019",
        "datetime": "2021/10/24 21:57:54",
        "stateName": "并网"
    },
    "G1020": {
        "name": "G1020",
        "code": "G1020",
        "datetime": "2018/9/6 09:49:22",
        "stateName": "并网"
    },
    "G1021": {
        "name": "G1021",
        "code": "G1021",
        "datetime": "2021/3/24 11:42:34",
        "stateName": "并网"
    },
    "G1022": {
        "name": "G1022",
        "code": "G1022",
        "datetime": "2019/2/18 22:26:31",
        "stateName": "并网"
    },
    "G1023": {
        "name": "G1023",
        "code": "G1023",
        "datetime": "2018/7/23 04:55:47",
        "stateName": "并网"
    },
    "G1024": {
        "name": "G1024",
        "code": "G1024",
        "datetime": "2021/10/4 14:33:08",
        "stateName": "并网"
    },
    "G1025": {
        "name": "G1025",
        "code": "G1025",
        "datetime": "2020/2/13 19:04:47",
        "stateName": "风机"
    },
    "G1026": {
        "name": "G1026",
        "code": "G1026",
        "datetime": "2019/12/28 04:31:46",
        "stateName": "并网"
    },
    "G1027": {
        "name": "G1027",
        "code": "G1027",
        "datetime": "2021/4/8 11:21:47",
        "stateName": "风机"
    },
    "G1028": {
        "name": "G1028",
        "code": "G1028",
        "datetime": "2019/10/5 18:38:08",
        "stateName": "并网"
    },
    "G1029": {
        "name": "G1029",
        "code": "G1029",
        "datetime": "2019/8/26 11:01:57",
        "stateName": "待机"
    },
    "G1030": {
        "name": "G1030",
        "code": "G1030",
        "datetime": "2021/1/27 22:06:52",
        "stateName": "并网"
    },
    "G1031": {
        "name": "G1031",
        "code": "G1031",
        "datetime": "2018/7/14 06:41:04",
        "stateName": "并网"
    },
    "G1032": {
        "name": "G1032",
        "code": "G1032",
        "datetime": "2017/9/20 19:04:12",
        "stateName": "并网"
    },
    "G1033": {
        "name": "G1033",
        "code": "G1033",
        "datetime": "2017/5/5 16:14:00",
        "stateName": "并网"
    },
    "G1034": {
        "name": "G1034",
        "code": "G1034",
        "datetime": "2018/2/5 04:42:56",
        "stateName": "并网"
    },
    "G1035": {
        "name": "G1035",
        "code": "G1035",
        "datetime": "2021/11/9 00:39:16",
        "stateName": "并网"
    },
    "G1036": {
        "name": "G1036",
        "code": "G1036",
        "datetime": "2019/5/17 13:15:19",
        "stateName": "并网"
    },
    "G1037": {
        "name": "G1037",
        "code": "G1037",
        "datetime": "2017/10/14 14:10:01",
        "stateName": "并网"
    },
    "G1038": {
        "name": "G1038",
        "code": "G1038",
        "datetime": "2017/12/6 19:40:01",
        "stateName": "并网"
    }
};
var sea = {
    "G1001": {
        "name": "G1001",
        "code": "G1001",
        "datetime": "2017/5/20 20:01:40",
        "stateName": "并网"
    },
    "G1002": {
        "name": "G1002",
        "code": "G1002",
        "datetime": "2018/5/1 21:05:00",
        "stateName": "并网"
    },
    "G1003": {
        "name": "G1003",
        "code": "G1003",
        "datetime": "2017/8/21 14:25:00",
        "stateName": "并网"
    },
    "G1004": {
        "name": "G1004",
        "code": "G1004",
        "datetime": "2019/1/29 15:26:40",
        "stateName": "故障"
    },
    "G1005": {
        "name": "G1005",
        "code": "G1005",
        "datetime": "2017/7/26 07:10:00",
        "stateName": "并网"
    },
    "G1006": {
        "name": "G1006",
        "code": "G1006",
        "datetime": "2018/9/1 14:55:00",
        "stateName": "并网"
    },
    "G1007": {
        "name": "G1007",
        "code": "G1007",
        "datetime": "2019/7/15 11:01:40",
        "stateName": "并网"
    },
    "G1008": {
        "name": "G1008",
        "code": "G1008",
        "datetime": "2017/3/24 03:15:00",
        "stateName": "故障"
    },
    "G1009": {
        "name": "G1009",
        "code": "G1009",
        "datetime": "2018/4/9 23:06:40",
        "stateName": "并网"
    },
    "G1010": {
        "name": "G1010",
        "code": "G1010",
        "datetime": "2019/1/24 22:58:20",
        "stateName": "并网"
    },
    "G1011": {
        "name": "G1011",
        "code": "G1011",
        "datetime": "2017/1/18 14:08:20",
        "stateName": "并网"
    },
    "G1012": {
        "name": "G1012",
        "code": "G1012",
        "datetime": "2016/10/23 09:45:00",
        "stateName": "并网"
    },
    "G1013": {
        "name": "G1013",
        "code": "G1013",
        "datetime": "2019/4/21 12:18:20",
        "stateName": "离线"
    },
    "G1014": {
        "name": "G1014",
        "code": "G1014",
        "datetime": "2016/8/2 10:16:40",
        "stateName": "并网"
    },
    "G1015": {
        "name": "G1015",
        "code": "G1015",
        "datetime": "2016/8/28 23:20:00",
        "stateName": "并网"
    },
    "G1016": {
        "name": "G1016",
        "code": "G1016",
        "datetime": "2016/10/2 12:06:40",
        "stateName": "并网"
    },
    "G1017": {
        "name": "G1017",
        "code": "G1017",
        "datetime": "2017/11/14 22:15:00",
        "stateName": "并网"
    },
    "G1018": {
        "name": "G1018",
        "code": "G1018",
        "datetime": "2016/8/17 20:35:00",
        "stateName": "并网"
    },
    "G1019": {
        "name": "G1019",
        "code": "G1019",
        "datetime": "2017/9/22 14:33:20",
        "stateName": "待机"
    },
    "G1020": {
        "name": "G1020",
        "code": "G1020",
        "datetime": "2019/11/25 14:11:40",
        "stateName": "并网"
    },
    "G1021": {
        "name": "G1021",
        "code": "G1021",
        "datetime": "2019/6/30 16:28:20",
        "stateName": "待机"
    },
    "G1022": {
        "name": "G1022",
        "code": "G1022",
        "datetime": "2018/7/8 07:51:40",
        "stateName": "并网"
    },
    "G1023": {
        "name": "G1023",
        "code": "G1023",
        "datetime": "2019/9/17 02:33:20",
        "stateName": "并网"
    },
    "G1024": {
        "name": "G1024",
        "code": "G1024",
        "datetime": "2019/5/27 17:36:40",
        "stateName": "并网"
    },
    "G1025": {
        "name": "G1025",
        "code": "G1025",
        "datetime": "2019/11/12 06:58:20",
        "stateName": "并网"
    },
    "G1026": {
        "name": "G1026",
        "code": "G1026",
        "datetime": "2017/10/26 20:31:40",
        "stateName": "并网"
    },
    "G1027": {
        "name": "G1027",
        "code": "G1027",
        "datetime": "2018/8/17 00:10:00",
        "stateName": "并网"
    },
    "G1028": {
        "name": "G1028",
        "code": "G1028",
        "datetime": "2017/10/4 03:50:00",
        "stateName": "并网"
    },
    "G1029": {
        "name": "G1029",
        "code": "G1029",
        "datetime": "2016/7/10 05:55:00",
        "stateName": "并网"
    },
    "G1030": {
        "name": "G1030",
        "code": "G1030",
        "datetime": "2019/6/1 02:51:40",
        "stateName": "并网"
    },
    "G1032": {
        "name": "G1032",
        "code": "G1032",
        "datetime": "2016/4/5 18:58:20",
        "stateName": "停机"
    },
    "G1031": {
        "name": "G1031",
        "code": "G1031",
        "datetime": "2018/3/24 04:08:20",
        "stateName": "停机"
    },
    "G1033": {
        "name": "G1033",
        "code": "G1033",
        "datetime": "2016/10/21 10:50:00",
        "stateName": "并网"
    },
    "G1034": {
        "name": "G1034",
        "code": "G1034",
        "datetime": "2018/8/11 23:51:40",
        "stateName": "并网"
    },
    "G1035": {
        "name": "G1035",
        "code": "G1035",
        "datetime": "2018/6/28 06:11:40",
        "stateName": "并网"
    },
    "G1036": {
        "name": "G1036",
        "code": "G1036",
        "datetime": "2016/7/17 13:51:40",
        "stateName": "并网"
    },
    "G1037": {
        "name": "G1037",
        "code": "G1037",
        "datetime": "2017/6/8 23:06:40",
        "stateName": "并网"
    },
    "G1038": {
        "name": "G1038",
        "code": "G1038",
        "datetime": "2016/6/9 00:41:40",
        "stateName": "并网"
    },
    "G1039": {
        "name": "G1039",
        "code": "G1039",
        "datetime": "2018/4/20 11:58:20",
        "stateName": "并网"
    },
    "G1040": {
        "name": "G1040",
        "code": "G1040",
        "datetime": "2019/9/24 18:25:00",
        "stateName": "并网"
    },
    "G1041": {
        "name": "G1041",
        "code": "G1041",
        "datetime": "2017/1/3 08:56:40",
        "stateName": "并网"
    },
    "G1042": {
        "name": "G1042",
        "code": "G1042",
        "datetime": "2018/4/27 17:15:00",
        "stateName": "并网"
    },
    "G1043": {
        "name": "G1043",
        "code": "G1043",
        "datetime": "2017/6/28 10:20:00",
        "stateName": "并网"
    },
    "G1044": {
        "name": "G1044",
        "code": "G1044",
        "datetime": "2017/10/9 11:28:20",
        "stateName": "并网"
    },
    "G1045": {
        "name": "G1045",
        "code": "G1045",
        "datetime": "2016/10/29 22:46:40",
        "stateName": "并网"
    },
    "G1046": {
        "name": "G1046",
        "code": "G1046",
        "datetime": "2016/8/10 19:25:00",
        "stateName": "并网"
    },
    "G1047": {
        "name": "G1047",
        "code": "G1047",
        "datetime": "2019/2/27 16:30:00",
        "stateName": "并网"
    },
    "G1048": {
        "name": "G1048",
        "code": "G1048",
        "datetime": "2019/7/31 12:48:20",
        "stateName": "并网"
    },
    "G1049": {
        "name": "G1049",
        "code": "G1049",
        "datetime": "2016/9/7 04:48:20",
        "stateName": "并网"
    },
    "G1050": {
        "name": "G1050",
        "code": "G1050",
        "datetime": "2017/2/22 01:13:20",
        "stateName": "并网"
    }
};
var SeaFan3D = /** @class */ (function (_super) {
    __extends(SeaFan3D, _super);
    function SeaFan3D(main) {
        var _this = _super.call(this, main.g3d) || this;
        _this.initCamera = {
            eye: [10685.61628, 11307.16194, 18277.0887],
            center: [-289.16021, 6277.92427, -1622.50098]
        };
        _this.main = main;
        _this.g3d = main.g3d;
        _this.url = 'scenes/tenant/demo_WindEnergy/风机单模/风机单模.json';
        _this.key = 'seaFan3D';
        _this.anim = new Anim_1.default(_this.dm);
        return _this;
    }
    SeaFan3D.prototype.handleInteractive = function (e) {
        var _a, _b;
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
        var view = this.view;
        var dm = this.dm;
        var tag = data ? data.getTag() : undefined;
        var displayName = data ? data.getDisplayName() : undefined;
        var parent = data ? data.getParent() : undefined;
        var fan = dm.getDataByTag('fan');
        if (kind === 'clickData') {
            if (dm.getDataByTag(tag + "board")) {
                view.flyTo(data, {
                    animation: {
                        duration: 1e3
                    },
                    ratio: 0.2
                });
                dm.getDataByTag('boards').eachChild(function (e) {
                    e.s('3d.visible', false);
                });
                dm.getDataByTag('fireBoards').eachChild(function (e) {
                    e.s('3d.visible', false);
                });
                dm.getDataByTag(tag + "board").s('3d.visible', true);
            }
            else if (dm.getDataByTag(displayName + "board")) {
                dm.getDataByTag(displayName + "board").p3(data.p3());
                view.flyTo(data.getParent(), {
                    animation: {
                        duration: 1e3
                    },
                    center: data.p3(),
                    ratio: 0.8
                });
                dm.getDataByTag('boards').eachChild(function (e) {
                    e.s('3d.visible', false);
                });
                dm.getDataByTag('fireBoards').eachChild(function (e) {
                    e.s('3d.visible', false);
                });
                dm.getDataByTag(displayName + "board").s('3d.visible', true);
            }
            else if (fan.isRelatedTo(data) && data.s('shape3d.opacity') !== 0) {
                var md_1, mp_1, mq_1;
                ['1', '2', '3'].forEach(function (e, i) {
                    if (data.getParent().getParent().getParent().getDisplayName().indexOf(e) > -1) {
                        md_1 = "MD" + ['A', 'B', 'C'][+e - 1];
                    }
                });
                ['迎风', '背风', '前', '后'].forEach(function (e, i) {
                    if (data.getDisplayName().indexOf(e) > -1) {
                        mp_1 = "MP" + (i + 1);
                    }
                });
                ['1', '2', '3', '4'].forEach(function (e, i) {
                    if (data.getParent().getDisplayName().indexOf(e) > -1) {
                        mq_1 = "MQ" + e;
                    }
                });
                NotifierManager_1.default.fire('showImageBoard', {
                    md: md_1,
                    mp: mp_1,
                    mq: mq_1
                });
            }
        }
        else if (kind === 'onDoubleClick') {
        }
        else if (kind === "doubleClickBackground") {
            this.restCamera();
        }
        else if (kind === "clickBackground") {
            dm.getDataByTag('boards').eachChild(function (e) {
                e.s('3d.visible', false);
            });
            dm.getDataByTag('fireBoards').eachChild(function (e) {
                e.s('3d.visible', false);
            });
        }
        else if (kind === 'onEnter') {
            if ((parent === null || parent === void 0 ? void 0 : parent.getTag()) === 'innerDevice' || ((_a = parent === null || parent === void 0 ? void 0 : parent.getParent()) === null || _a === void 0 ? void 0 : _a.getTag()) === 'fireDevice') {
                data.s({
                    'brightness': 1.5,
                    'envmap': 1
                });
            }
        }
        else if (kind === 'onLeave') {
            if ((parent === null || parent === void 0 ? void 0 : parent.getTag()) === 'innerDevice' || ((_b = parent === null || parent === void 0 ? void 0 : parent.getParent()) === null || _b === void 0 ? void 0 : _b.getTag()) === 'fireDevice') {
                data.s({
                    'brightness': 1,
                    'envmap': 0.3
                });
            }
        }
    };
    SeaFan3D.prototype.handlePropertyChange = function (e) {
        _super.prototype.handlePropertyChange.call(this, e);
        var _a = this, dm = _a.dm, view = _a.view;
        if (e.property === 'eye') {
        }
    };
    SeaFan3D.prototype.onPostDeserialize = function (json, dm, view, list) {
        config_1.default.update2d = util_1.isDoSymbolAnim;
        view.moveCamera([-125.16392, 14924.59015, -479.85946], [-123.7876, 8999.8928, -871.46179]);
        dm.getDataByTag('进场动画').s('3d.visible', false);
        dm.getDataByTag('线框模式').s('3d.visible', false);
        dm.getDataByTag('发电工艺').s('3d.visible', false);
        dm.getDataByTag('爆炸效果').s('3d.visible', false);
        if (config_1.default.from === '海上') {
            config_1.default.fanList = sea;
        }
        else {
            config_1.default.fanList = land;
        }
        player_1.default.setCurrentFrame(view, '内部结构爆炸', null, 0);
        player_1.default.setCurrentFrame(view, '风机底座01出现', null, 0);
        player_1.default.setCurrentFrame(view, '风机底座02出现', null, 0);
        player_1.default.setCurrentFrame(view, '风机出现', null, 0);
        player_1.default.setCurrentFrame(view, '风机透明变化', null, 0);
        player_1.default.setCurrentFrame(view, '线框出现', null, 0);
        ht.animationplayer.g3d = view;
        if (!ht.animationplayer.player3d) {
            ht.animationplayer.player3d = new ht.animationplayer.blueprintplayer(view);
        }
        ht.animationplayer.player3d.init();
        setTimeout(function () {
            dm.getDataByTag('进场动画').s('onClick')(null, dm.getDataByTag('进场动画'), view);
        }, 1e3);
        // this.restCamera(() => {
        //     player.play(view, '风机底座01出现', null, '风机底座01出现');
        //     player.addEvent('风机底座01出现', () => {
        //         player.play(view, '风机底座02出现');
        //         player.play(view, '风机出现', null, '风机出现');
        //     });
        //     player.addEvent('风机出现', () => {
        //         player.play(view, '阴影变化');
        //     });
        // });
    };
    SeaFan3D.prototype.restCamera = function (callBack) {
        this.g3d.moveCamera(this.initCamera.eye, this.initCamera.center, {
            duration: 2000,
            finishFunc: function () {
                callBack && callBack();
            }
        });
    };
    SeaFan3D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaFan3D.prototype.onSetup = function () {
        _super.prototype.onSetup.call(this);
        NotifierManager_1.default.add('fanState', this.fanState, this);
        NotifierManager_1.default.add('wfState', this.wfState, this);
        NotifierManager_1.default.add('engineRoomCamera', this.engineRoomCamera, this);
        NotifierManager_1.default.add('powerProcess', this.powerProcess, this);
        NotifierManager_1.default.add('fanSplit', this.fanSplit, this);
        NotifierManager_1.default.add('towerBaseCamera', this.towerBaseCamera, this);
        NotifierManager_1.default.add('defaultCamera', this.defaultCamera, this);
        NotifierManager_1.default.add('fireModule', this.fireModule, this);
        NotifierManager_1.default.add('productModule', this.productModule, this);
        NotifierManager_1.default.add('monitorModule', this.monitorModule, this);
        NotifierManager_1.default.add('setName', this.setName, this);
    };
    SeaFan3D.prototype.onTearDown = function () {
        this.anim.clear();
        _super.prototype.onTearDown.call(this);
        NotifierManager_1.default.remove('fanState', this.fanState, this);
        NotifierManager_1.default.remove('wfState', this.wfState, this);
        NotifierManager_1.default.remove('engineRoomCamera', this.engineRoomCamera, this);
        NotifierManager_1.default.remove('powerProcess', this.powerProcess, this);
        NotifierManager_1.default.remove('fanSplit', this.fanSplit, this);
        NotifierManager_1.default.remove('towerBaseCamera', this.towerBaseCamera, this);
        NotifierManager_1.default.remove('defaultCamera', this.defaultCamera, this);
        NotifierManager_1.default.remove('fireModule', this.fireModule, this);
        NotifierManager_1.default.remove('productModule', this.productModule, this);
        NotifierManager_1.default.remove('monitorModule', this.monitorModule, this);
        NotifierManager_1.default.remove('setName', this.setName, this);
        config_1.default.initFan = true;
        util_1.isDoSymbolAnim = config_1.default.update2d;
    };
    /**
     * 风机启停
     * @param state
     */
    SeaFan3D.prototype.fanState = function (state) {
        if (state === void 0) { state = 'on'; }
        var _a = this, view = _a.view, dm = _a.dm;
        var fan = dm.getDataByTag('fan').getChildAt(0);
        if (state === 'on') {
            var z_1 = fan.getRotationZ();
            this.anim.startAnim({
                duration: 2e3,
                easing: function (t) { return 1 - Math.sin((1 - t) * Math.PI / 2); },
                action: function (v, t) {
                    fan.setRotationZ(z_1 - Math.PI * 2 * v);
                },
                finishFunc: function () {
                    player_1.default._animationMap.get('风扇转动') ? player_1.default.resume('风扇转动') : player_1.default.play(view, '风扇转动');
                }
            });
        }
        else if (state === 'off') {
            player_1.default.pause('风扇转动');
            var z_2 = fan.getRotationZ();
            this.anim.startAnim({
                duration: 2e3,
                easing: function (t) { return Math.sin(t * Math.PI / 2); },
                action: function (v, t) {
                    fan.setRotationZ(z_2 - Math.PI * 2 * v);
                }
            });
        }
        config_1.setConfig('fanState', state);
    };
    /**
     * 线框模式
     * @param state
     */
    SeaFan3D.prototype.wfState = function (state) {
        if (state === void 0) { state = 'on'; }
        var _a = this, view = _a.view, dm = _a.dm;
        if (state === 'on') {
            player_1.default.play(view, '线框出现', null, null, null, 2);
            setTimeout(function () {
                player_1.default.play(view, '风机透明变化', null, null, null, 2);
                player_1.default.play(view, '场景变化', null, null, null, 2);
            }, 1.5e3);
            view.moveCamera([1461.1975700000003, 10161.58299, 1337.0095599999986], [-229.7171, 9270.90781, -29.79828999999995], {
                duration: 1e3
            });
        }
        else if (state === 'off') {
            player_1.default.playBackward(view, '线框出现', null, null, null, 2);
            player_1.default.playBackward(view, '风机透明变化', null, null, null, 2);
            player_1.default.playBackward(view, '场景变化', null, null, null, 2);
            view.moveCamera([10152.9511, 12404.08814, 19330.96985], [1401.83622, 6008.26026, 1214.78532], {
                duration: 2e3
            });
        }
        config_1.setConfig('wfState', state);
    };
    /**
     * 机舱视角
     */
    SeaFan3D.prototype.engineRoomCamera = function (callBack) {
        var _a = this, view = _a.view, dm = _a.dm;
        if (config_1.default.fanState === 'on') {
            this.main.g2d.fireInteractorEvent({
                kind: 'onDown',
                type: 'data',
                data: this.main.g2d.dm().getDataByTag('风机启停')
            });
        }
        this.wfVisible(false);
        view.moveCamera([1461.1975700000003, 10161.58299, 1337.0095599999986], [-229.7171, 9270.90781, -29.79828999999995], {
            duration: 2e3,
            finishFunc: function () {
                callBack && callBack();
            }
        });
        // view.flyTo(dm.getDataByTag('engineRoom'), {
        //     animation: {
        //         duration: 2e3,
        //         finishFunc: () => {
        //             callBack && callBack();
        //         }
        //     },
        //     direction: [1, 0, 0.5]
        // })
    };
    /**
     * 塔基视角
     */
    SeaFan3D.prototype.towerBaseCamera = function (callBack) {
        var _a = this, view = _a.view, dm = _a.dm;
        if (config_1.default.fanState === 'on') {
            this.main.g2d.fireInteractorEvent({
                kind: 'onDown',
                type: 'data',
                data: this.main.g2d.dm().getDataByTag('风机启停')
            });
        }
        this.wfVisible(false);
        view.moveCamera([-561.0284271498273, 365.51446602299666, 485.81622242009075], [166.7111940061457, 23.8547143684322, -152.44725207515094], {
            duration: 2e3,
            finishFunc: function () {
                callBack && callBack();
            }
        });
    };
    /**
   * 初始视角
   */
    SeaFan3D.prototype.defaultCamera = function (callBack) {
        var _a = this, view = _a.view, dm = _a.dm;
        this.restCamera(function () {
            callBack && callBack();
        });
        this.wfVisible(true);
    };
    /**
    * 爆炸效果
    */
    SeaFan3D.prototype.fanSplit = function (state) {
        if (state === void 0) { state = 'on'; }
        var _a = this, view = _a.view, dm = _a.dm;
        if (state === 'on') {
            dm.getDataByTag('爆炸效果').s('onClick')(null, dm.getDataByTag('爆炸效果'), view);
        }
        else if (state === 'off') {
            dm.getDataByTag('爆炸效果').s('onDoubleClick')(null, dm.getDataByTag('爆炸效果'), view);
        }
        config_1.setConfig('fanSplit', state);
    };
    /**
     * 发电工艺
     */
    SeaFan3D.prototype.powerProcess = function (state) {
        if (state === void 0) { state = 'on'; }
        var _a = this, view = _a.view, dm = _a.dm;
        if (state === 'on') {
            dm.getDataByTag('发电工艺').s('onClick')(null, dm.getDataByTag('发电工艺'), view);
        }
        else if (state === 'off') {
            dm.getDataByTag('发电工艺').s('onDoubleClick')(null, dm.getDataByTag('发电工艺'), view);
        }
        config_1.setConfig('powerProcess', state);
    };
    /**
     * 消防模块初始化
     */
    SeaFan3D.prototype.fireModule = function () {
        var _a, _b, _c, _d, _e;
        var _f = this, dm = _f.dm, view = _f.view;
        this.anim.clear();
        this.wfVisible(true);
        // 默认展示线框模式，内部展示消防设备
        // 生产模块下的设备隐藏
        (_a = dm.getDataByTag('innerDevice')) === null || _a === void 0 ? void 0 : _a.eachChild(function (e) {
            e.s({
                '3d.selectable': false,
                'shape3d.opacity': 0.275,
                'shape3d.transparent': true
            });
        });
        (_b = dm.getDataByTag('fireDevice')) === null || _b === void 0 ? void 0 : _b.s('3d.visible', true);
        (_c = dm.getDataByTag('MDA')) === null || _c === void 0 ? void 0 : _c.s('3d.visible', false);
        (_d = dm.getDataByTag('MDB')) === null || _d === void 0 ? void 0 : _d.s('3d.visible', false);
        (_e = dm.getDataByTag('MDC')) === null || _e === void 0 ? void 0 : _e.s('3d.visible', false);
        if (config_1.default.wfState === 'off') {
            this.main.g2d.fireInteractorEvent({
                kind: 'onDown',
                type: 'data',
                data: this.main.g2d.dm().getDataByTag('线框模式')
            });
        }
        if (config_1.default.fanSplit === 'on') {
            this.fanSplit('off');
        }
    };
    /**
     * 生产模块初始化
     */
    SeaFan3D.prototype.productModule = function () {
        var _a, _b, _c, _d, _e;
        var _f = this, dm = _f.dm, view = _f.view;
        this.anim.clear();
        this.wfVisible(true);
        // 默认展示线框模式，内部展示消防设备
        // 生产模块下的设备隐藏
        (_a = dm.getDataByTag('innerDevice')) === null || _a === void 0 ? void 0 : _a.eachChild(function (e) {
            e.s({
                '3d.selectable': true,
                'shape3d.opacity': 1,
                'shape3d.transparent': false
            });
        });
        (_b = dm.getDataByTag('fireDevice')) === null || _b === void 0 ? void 0 : _b.s('3d.visible', false);
        (_c = dm.getDataByTag('MDA')) === null || _c === void 0 ? void 0 : _c.s('3d.visible', false);
        (_d = dm.getDataByTag('MDB')) === null || _d === void 0 ? void 0 : _d.s('3d.visible', false);
        (_e = dm.getDataByTag('MDC')) === null || _e === void 0 ? void 0 : _e.s('3d.visible', false);
        if (config_1.default.wfState === 'off') {
            this.main.g2d.fireInteractorEvent({
                kind: 'onDown',
                type: 'data',
                data: this.main.g2d.dm().getDataByTag('线框模式')
            });
        }
    };
    /**
    * 监测模块初始化
    */
    SeaFan3D.prototype.monitorModule = function () {
        var _this = this;
        var _a, _b, _c, _d, _e;
        var _f = this, dm = _f.dm, view = _f.view;
        this.wfVisible(true);
        // 该模块下展示风机外壳，底部无按钮，不需要判断风机状态，默认为停止状态
        (_a = dm.getDataByTag('innerDevice')) === null || _a === void 0 ? void 0 : _a.eachChild(function (e) {
            e.s({
                '3d.selectable': false,
                'shape3d.opacity': 0.275,
                'shape3d.transparent': true
            });
        });
        (_b = dm.getDataByTag('fireDevice')) === null || _b === void 0 ? void 0 : _b.s('3d.visible', false);
        (_c = dm.getDataByTag('MDA')) === null || _c === void 0 ? void 0 : _c.s('3d.visible', true);
        (_d = dm.getDataByTag('MDB')) === null || _d === void 0 ? void 0 : _d.s('3d.visible', true);
        (_e = dm.getDataByTag('MDC')) === null || _e === void 0 ? void 0 : _e.s('3d.visible', true);
        this.anim.clear();
        var offset = 0.1;
        var v = 0;
        this.anim.startAnim({
            frames: Infinity,
            interval: 50,
            action: function () {
                v += offset;
                dm.eachByBreadthFirst(function (data) {
                    var opacity = data.s('shape3d.opacity');
                    if (opacity !== 0) {
                        var s = 0.2 + (Math.abs(1 - (v % 2))) * 0.8;
                        data.s('shape3d.opacity', s);
                    }
                }, dm.getDataByTag('MDA'), _this);
                dm.eachByBreadthFirst(function (data) {
                    var opacity = data.s('shape3d.opacity');
                    if (opacity !== 0) {
                        var s = 0.2 + (Math.abs(1 - (v % 2))) * 0.8;
                        data.s('shape3d.opacity', s);
                    }
                }, dm.getDataByTag('MDB'), _this);
                dm.eachByBreadthFirst(function (data) {
                    var opacity = data.s('shape3d.opacity');
                    if (opacity !== 0) {
                        var s = 0.2 + (Math.abs(1 - (v % 2))) * 0.8;
                        data.s('shape3d.opacity', s);
                    }
                }, dm.getDataByTag('MDC'), _this);
            }
        });
        if (config_1.default.wfState === 'on') {
            player_1.default.playBackward(view, '线框出现', null, null, null, 2);
            player_1.default.playBackward(view, '风机透明变化', null, null, null, 2);
            player_1.default.playBackward(view, '场景变化', null, null, null, 2);
            view.moveCamera([7434.283642365872, 12912.352322144136, 11180.321725411817], [1015.1979056600258, 9462.390333758578, 521.00899], {
                duration: 2e3
            });
            config_1.setConfig('wfState', 'off');
        }
        if (config_1.default.fanState === 'on') {
            this.main.g2d.fireInteractorEvent({
                kind: 'onDown',
                type: 'data',
                data: this.main.g2d.dm().getDataByTag('风机启停')
            });
        }
        if (config_1.default.fanSplit === 'on') {
            player_1.default.playBackward(view, '内部结构爆炸');
            config_1.setConfig('fanSplit', 'off');
        }
    };
    /**
     * 设置风机编号
    */
    SeaFan3D.prototype.setName = function (name) {
        var _a;
        var _b = this, dm = _b.dm, view = _b.view;
        // 设置编号
        ((_a = dm.getDataByTag('code')) === null || _a === void 0 ? void 0 : _a.a('text', name)) && view.invalidateCachedTexture(dm.getDataByTag('code'));
    };
    /**
     *
     * @param visible
     */
    SeaFan3D.prototype.wfVisible = function (visible) {
        if (visible === void 0) { visible = true; }
        var dm = this.dm;
        dm.getDataByTag('风机外壳').getChildAt(0).s('3d.visible', visible);
        dm.getDataByTag('fan').s('3d.visible', visible);
        dm.getDataByTag('wf').eachChild(function (e, i) {
            if ([0, 1, 6, 7, 8, 9, 10, 11, 12, 13].indexOf(i) > -1) {
                e.s('3d.visible', visible);
            }
        });
        dm.getDataByTag('MDA').getParent().getChildAt(0).s('3d.visible', visible);
        dm.getDataByTag('MDB').getParent().getChildAt(0).s('3d.visible', visible);
        dm.getDataByTag('MDC').getParent().getChildAt(0).s('3d.visible', visible);
    };
    return SeaFan3D;
}(View_1.default));
exports.default = SeaFan3D;
