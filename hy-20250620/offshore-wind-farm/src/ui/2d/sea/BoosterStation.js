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
var SeaBoosterStation2D = /** @class */ (function (_super) {
    __extends(SeaBoosterStation2D, _super);
    function SeaBoosterStation2D(g2d) {
        var _this = _super.call(this, g2d) || this;
        _this.url = 'displays/tenant/demo_WindEnergy/设计/升压站/升压站.json';
        _this.key = 'seaBoosterStation2D';
        var notifier = player_1.default.getNotifier();
        notifier.add(function (e) {
        });
        NotifierManager_1.default.add('currtSea3d', function (key) {
            _this.currtSea3d = key;
            if (_this.currtSea3d === 'seaBoosterStationGIS3d') {
                _this.getNode('meun') && _this.getNode('meun').a('isChooseIndex', 1);
            }
            else if (_this.currtSea3d === 'SeaBoosterStationfloor23D') {
                _this.getNode('meun') && _this.getNode('meun').a('isChooseIndex', 0);
            }
        });
        NotifierManager_1.default.add('quitInspectionGray', function (key) {
            _this.getNode('quitInspection').s('2d.gray', key);
            _this.getNode('quitInspection').s('2d.visible', !key);
        });
        return _this;
    }
    SeaBoosterStation2D.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
        var view = this.view;
        var displayName = data ? data.getDisplayName() : undefined, parent = data ? data.getParent() : undefined, tag = data ? data.getTag() : undefined, parentTag = parent ? parent.getTag() : undefined;
        if (kind === 'clickData') {
            if (data.s('2d.gray'))
                return;
            if (tag === "returnButton") {
                NotifierManager_1.default.fire('leaveStation', true);
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'seaFans3D');
                NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, 'seaProduction2D');
                return;
            }
            if (tag === "quitInspection") {
                NotifierManager_1.default.fire('quitInspection', this.currtSea3d);
                data.s('2d.gray', true);
                this.getNode('quitInspection').s('2d.visible', false);
            }
        }
        if (kind === 'onEnter' && type === 'data') {
            return;
        }
        if (kind === 'onLeave' && type === 'data') {
            return;
        }
    };
    SeaBoosterStation2D.prototype.onPostDeserialize = function (json, dm, view, list) {
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        setTimeout(function () {
            player_1.default.play(view, '边框动画', null, '边框动画');
            player_1.default.addEvent('边框动画', function () {
                player_1.default.play(view, '元素出现');
                player_1.default.playSymbol(view, null, null);
            });
        }, 50);
        this.menuChange();
    };
    SeaBoosterStation2D.prototype.menuChange = function () {
        var _this = this;
        if (this.currtSea3d === 'seaBoosterStationGIS3d') {
            this.getNode('meun').a('isChooseIndex', 1);
        }
        else if (this.currtSea3d === 'SeaBoosterStationfloor23D') {
            this.getNode('meun').a('isChooseIndex', 0);
        }
        this.getNode('smallPanes').eachChild(function (d, i) {
            d.a('ht.close', function (event2, data, view) {
                _this.getNode('meun').a('itemChoooseIndex', null);
                player_1.default.playBackward(view, '展示面板', data);
            });
        });
        this.getNode('meun').a('ht.onClickCell', function (event2, cell, row, column, rowIndex, collndex, data, view) {
            var lp = view.lp(event2);
            var rectTitle = row.rectTitle;
            if (ht.Default.containsPoint(rectTitle, lp) && data.a('isChooseIndex') !== rowIndex) {
                if (data.a('isChooseIndex'))
                    data.a('ht.dataSource')[data.a('isChooseIndex')].height = null;
                data.a('isChooseIndex', rectTitle.rowIndex);
                if (data.a('itemChoooseIndex') !== null) {
                    data.a('itemChoooseIndex', null);
                    player_1.default.setCurrentFrame(view, '展示面板', null, 0);
                }
                data.iv();
                NotifierManager_1.default.fire('quitInspection', null);
                _this.getNode('quitInspection').s('2d.gray', true);
                _this.getNode('quitInspection').s('2d.visible', false);
                if ((row.title === '陆上220kv GIS室' || row.title === "3号主变室" || row.title === "4号主变室" || row.title === "5号主变室") && _this.currtSea3d !== 'seaBoosterStationGIS3d') {
                    _this.currtSea3d = 'seaBoosterStationGIS3d';
                    NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'seaBoosterStationGIS3d');
                }
                if ((row.title === '海上220kv GIS室' || row.title === "1号主变室" || row.title === "2号主变室") && _this.currtSea3d !== 'SeaBoosterStationfloor23D') {
                    _this.currtSea3d = 'SeaBoosterStationfloor23D';
                    NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, 'SeaBoosterStationfloor23D');
                }
                if (row.title === '陆上220kv GIS室') {
                    NotifierManager_1.default.fire('moveCameraGIS3d', {
                        eye: [646.032932280249, 715.0605875544773, 353.6054516713256],
                        center: [118.59914265017115, 130.01510316760047, 27.358665411826447]
                    });
                }
                else if (row.title === "3号主变室") {
                    NotifierManager_1.default.fire('moveCameraGIS3d', {
                        eye: [-446.2900709478058, 522.5227542812845, -268.18865259718734],
                        center: [-192.079194240227, 130.01510133597978, -186.3141844160184]
                    });
                }
                else if (row.title === "4号主变室") {
                    NotifierManager_1.default.fire('moveCameraGIS3d', {
                        eye: [-379.96213783739285, 424.1067598460745, -14.662161698000453],
                        center: [-188.00711427891292, 130.01512128683518, 31.90312279138496]
                    });
                }
                else if (row.title === "5号主变室") {
                    NotifierManager_1.default.fire('moveCameraGIS3d', {
                        eye: [-484.48140501400746, 369.9882115899578, 105.56740169934449],
                        center: [-233.43945906565827, 130.01512803837204, 175.5374610431971]
                    });
                }
                else if (row.title === "1号主变室") {
                    NotifierManager_1.default.fire('moveCameraFloor23D', {
                        eye: [-1505.5393064645489, 149.5320094407707, 2603.6703239057456],
                        center: [-1520.832181628255, 84.10430014525842, 2646.4262296675865]
                    });
                }
                else if (row.title === "2号主变室") {
                    NotifierManager_1.default.fire('moveCameraFloor23D', {
                        eye: [-1533.0878565146772, 153.60191422815177, 2700.5864547672672],
                        center: [-1526.2045278295443, 84.10430008761894, 2662.3055709356167]
                    });
                }
                return;
            }
            row.items.forEach(function (d, i) {
                if (i !== data.a('itemChoooseIndex') && ht.Default.containsPoint(d.rect, lp)) {
                    player_1.default.setCurrentFrame(view, '展示面板', null, 0);
                    player_1.default.play(view, '展示面板', _this.getNode(d.tag));
                    _this.getNode(d.tag).a('name', d.name);
                    data.a('itemChoooseIndex', i);
                    if (row.title === "3号主变室" || row.title === "4号主变室" || row.title === "5号主变室") {
                        NotifierManager_1.default.fire('moveCameraGIS3d', {
                            eye: d.eye,
                            center: d.center
                        });
                    }
                }
            });
        });
    };
    SeaBoosterStation2D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaBoosterStation2D.prototype.onTearDown = function () {
        player_1.default.removeAll(this.view);
        this.currtSea3d = null;
        _super.prototype.onTearDown.call(this);
    };
    return SeaBoosterStation2D;
}(View_1.default));
exports.default = SeaBoosterStation2D;
