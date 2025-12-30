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
/**
 * 风机零部件拆解 3D 视图
 * 直接加载 OBJ 模型，将 6 个部件排成 2×3 网格展示
 */
var FanParts3D = /** @class */ (function (_super) {
    __extends(FanParts3D, _super);
    function FanParts3D(view) {
        var _this = _super.call(this, view) || this;
        _this._inited = false;
        _this.key = 'fanParts3D';
        // 不再通过 url 反序列化场景
        _this.url = '';
        return _this;
    }
    /**
     * 禁用一切交互
     */
    FanParts3D.prototype.onSetup = function () {
        _super.prototype.onSetup.call(this);
        this.view.setInteractors([]);
    };
    /**
     * 改写切换逻辑：第一次切换到该视图时构建场景
     */
    FanParts3D.prototype.handleSwitch = function (key) {
        if (key === this.key) {
            if (!this.active) {
                this.active = true;
                this.onSetup();
            }
            if (!this._inited) {
                this.buildParts();
                this._inited = true;
            }
        }
        else if (this.active) {
            this.onTearDown();
            this.active = false;
        }
    };
    /**
     * 加载六大部件并排布
     */
    FanParts3D.prototype.buildParts = function () {
        var _this = this;
        var dm = this.dm;
        dm.clear();
        // 2×3 网格坐标（x, y, z）
        var gridPos = [
            [-4000, 0, 1500],
            [0, 0, 1500],
            [4000, 0, 1500],
            [-4000, 0, -1500],
            [0, 0, -1500],
            [4000, 0, -1500]
        ];
        // TODO: 补全其余 5 个部件的 OBJ/MTL 路径
        var parts = [
            {
                shape: 'generator',
                obj: 'assets/tenant/demo_WindEnergy/3D/邱/发电机.obj',
                mtl: 'assets/tenant/demo_WindEnergy/3D/邱/发电机.mtl'
            }
            // 其余部件示例：
            // { shape: 'tower', obj: 'assets/…/塔筒.obj', mtl: 'assets/…/塔筒.mtl' },
            // …
        ];
        parts.forEach(function (part, idx) {
            // 预注册 shape3dModel，避免重复加载
            if (!ht.Default.getShape3dModel(part.shape)) {
                ht.Default.loadObj(part.obj, part.mtl, {
                    shape3d: part.shape,
                    finishFunc: function (_json, _nodes, rawS3) {
                        // 创建节点
                        var node = new ht.Node();
                        node.s('shape3d', part.shape);
                        var pos = gridPos[idx] || [0, 0, 0];
                        node.p3(pos[0], pos[1], pos[2]);
                        node.s('3d.selectable', false);
                        dm.add(node);
                    }
                });
            }
            else {
                var node = new ht.Node();
                node.s('shape3d', part.shape);
                var pos = gridPos[idx] || [0, 0, 0];
                node.p3(pos[0], pos[1], pos[2]);
                node.s('3d.selectable', false);
                dm.add(node);
            }
        });
        // 稍后调整相机，保证一次性看到所有部件
        setTimeout(function () {
            var g3d = _this.view;
            if (g3d.setEye) {
                g3d.setEye([0, 4000, 9000]);
                g3d.setCenter([0, 0, 0]);
            }
            else if (g3d.moveCamera) {
                g3d.moveCamera([0, 4000, 9000], [0, 0, 0]);
            }
        }, 1200);
    };
    return FanParts3D;
}(View_1.default));
exports.default = FanParts3D;
