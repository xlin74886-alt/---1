"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var NotifierManager_1 = require("../util/NotifierManager");
var constant_1 = require("../util/constant");
var earth_1 = require("./2d/earth");
var earth_2 = require("./3d/earth");
var province_1 = require("./2d/province");
var province_2 = require("./3d/province");
var seaFans_1 = require("./3d/sea/seaFans");
var Production_1 = require("./2d/sea/Production");
var Construction_1 = require("./2d/sea/Construction");
var Safe_1 = require("./2d/sea/Safe");
var BoosterStation_1 = require("./2d/sea/BoosterStation");
var BoosterStationGIS_1 = require("./3d/sea/BoosterStationGIS");
var BoosterStationFloor2_1 = require("./3d/sea/BoosterStationFloor2");
var BoosterStationFloor3_1 = require("./3d/sea/BoosterStationFloor3");
var FanProduction_1 = require("./2d/sea/FanProduction");
var FanMonitor_1 = require("./2d/sea/FanMonitor");
var FanFire_1 = require("./2d/sea/FanFire");
var Fan_1 = require("./3d/sea/Fan");
var LoadSea_1 = require("./LoadSea");
var FanParts_1 = require("./3d/sea/FanParts");
var Main = /** @class */ (function () {
    function Main() {
        var g2d = this.g2d = new ht.graph.GraphView();
        var g3d = this.g3d = new ht.graph3d.Graph3dView();
        var mapInteractor = new ht.graph3d.MapInteractor(g3d);
        g3d.setInteractors([mapInteractor]);
        this.initView();
        this.event = NotifierManager_1.default;
        new earth_1.default(g2d);
        new earth_2.default(g3d);
        new province_1.default(g2d);
        new province_2.default(g3d);
        new LoadSea_1.default(g2d);
        new seaFans_1.default(g3d);
        new Production_1.default(g2d);
        new Construction_1.default(g2d);
        new Safe_1.default(g2d);
        new BoosterStation_1.default(g2d);
        new BoosterStationGIS_1.default(g3d);
        new BoosterStationFloor2_1.default(g3d);
        new BoosterStationFloor3_1.default(g3d);
        new FanProduction_1.default(g2d);
        new FanMonitor_1.default(g2d);
        new FanFire_1.default(g2d);
        new Fan_1.default(this);
        new FanParts_1.default(g3d);
        // this.switch2d('seaProduction2D')
        // this.switch3d('seaFans3D')
        // this.switch2d('seaBoosterStation2D')
        // this.switch3d('seaBoosterStationGIS3d')
        // this.switch2d('seaFanProduction2D')
        // this.switch3d('seaFan3D')
        this.switch2d('loadSea');
        // this.switch3d('seaFans3D')
    }
    Main.prototype.initView = function () {
        var g2d = this.g2d;
        var g3d = this.g3d;
        // 选中边框为0
        g2d.getSelectWidth = function () { return 0; };
        // 禁止缩放
        g2d.setZoomable(false);
        // 禁止平移
        g2d.setPannable(false);
        // 禁止框选
        g2d.setRectSelectable(false);
        // 隐藏滚动条
        g2d.setScrollBarVisible(false);
        // 禁止图元移动
        g2d.setMovableFunc(function () { return false; });
        var handler = function (event) {
            if (g2d.getDataAt(event)) {
                event.stopPropagation();
            }
        };
        g2d.getView().addEventListener('mousedown', handler);
        g2d.getView().addEventListener('touchstart', handler);
        g2d.getView().addEventListener('wheel', handler);
        g3d.getBrightness = function (data) { return data.s("brightness"); };
        g2d.addToDOM(g3d.getView());
        g3d.addToDOM();
    };
    Main.prototype.switch = function (key) {
        if (key === void 0) { key = constant_1.INDEX; }
        this.switch2d(key);
        this.switch3d(key);
    };
    Main.prototype.switch2d = function (key) {
        if (key === void 0) { key = constant_1.INDEX; }
        NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_2D_VIEW, key);
    };
    Main.prototype.switch3d = function (key) {
        if (key === void 0) { key = constant_1.INDEX; }
        NotifierManager_1.default.fire(constant_1.EVENT_SWITCH_3D_VIEW, key);
    };
    return Main;
}());
exports.default = Main;
