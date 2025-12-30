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
var player_1 = require("../../../util/player");
var SeaBoosterStationfloor33D = /** @class */ (function (_super) {
    __extends(SeaBoosterStationfloor33D, _super);
    function SeaBoosterStationfloor33D(g3d) {
        var _this = _super.call(this, g3d) || this;
        _this.initCamera = {
            eye: [-1631.00349, 209.04059, 2575.0988],
            center: [-1513.83537, 108.67111, 2664.02339]
        };
        _this.g3d = g3d;
        _this.url = 'scenes/tenant/demo_WindEnergy/海上风机/升压站3层.json';
        _this.key = 'seaBoosterStationfloor33D';
        return _this;
    }
    SeaBoosterStationfloor33D.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        var kind = e.kind, data = e.data, type = e.type;
        var view = this.view;
        var dm = this.dm;
        var tag = data ? data.getTag() : undefined;
        var displayName = data ? data.getDisplayName() : undefined;
        var parent = data ? data.getParent() : undefined;
        if (kind === 'clickData') {
        }
        if (kind === 'onDoubleClick') {
        }
        if (kind === "doubleClickBackground") {
            this.restCamera();
        }
    };
    SeaBoosterStationfloor33D.prototype.handlePropertyChange = function (e) {
        _super.prototype.handlePropertyChange.call(this, e);
        var _a = this, dm = _a.dm, view = _a.view;
        if (e.property === 'eye') {
        }
    };
    SeaBoosterStationfloor33D.prototype.onPostDeserialize = function (json, dm, view, list) {
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        view.setFogDisabled(true);
        this.restCamera();
    };
    SeaBoosterStationfloor33D.prototype.restCamera = function () {
        this.g3d.moveCamera(this.initCamera.eye, this.initCamera.center, {
            duration: 2000,
            finishFunc: function () {
            }
        });
    };
    SeaBoosterStationfloor33D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaBoosterStationfloor33D.prototype.onTearDown = function () {
        player_1.default.removeAll(this.view);
        _super.prototype.onTearDown.call(this);
    };
    return SeaBoosterStationfloor33D;
}(View_1.default));
exports.default = SeaBoosterStationfloor33D;
