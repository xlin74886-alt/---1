"use strict";
var __spreadArrays = (this && this.__spreadArrays) || function () {
    for (var s = 0, i = 0, il = arguments.length; i < il; i++) s += arguments[i].length;
    for (var r = Array(s), k = 0, i = 0; i < il; i++)
        for (var a = arguments[i], j = 0, jl = a.length; j < jl; j++, k++)
            r[k] = a[j];
    return r;
};
Object.defineProperty(exports, "__esModule", { value: true });
var util_1 = require("./util");
var PolylineRoam = /** @class */ (function () {
    /**
     * @param g3d
     * @param polyline
     * @param eyeOffset 视角偏移值
     */
    function PolylineRoam(g3d, polyline, eyeOffset) {
        var _a;
        if (eyeOffset === void 0) { eyeOffset = [0, 1, 0]; }
        this.local = 0; //当前位置
        this.speed = 1.5; //速度 单位/秒
        this.speedScale = 1; //速度缩放
        this.headMoveRate = 0.1; //头部旋转比
        this.centerMultiplyScalar = 20; //视角与中心点缩放比
        this.isStart = false;
        this.isPause = false;
        this.localListeners = []; //位置监听
        this.curLocalListenerIndex = -1; //当前监听index
        this.g3d = g3d;
        this.polyline = polyline;
        this.eyeOffset = new ((_a = ht.Math.Vector3).bind.apply(_a, __spreadArrays([void 0], eyeOffset)))();
    }
    /**
     * 开始
     */
    PolylineRoam.prototype.start = function (local) {
        if (local === void 0) { local = 0; }
        this.local = local;
        this.isStart = true;
        this.isPause = false;
        this.darkBeforeLocalListeners();
    };
    /**
     * 停止
     */
    PolylineRoam.prototype.stop = function () {
        this.isStart = false;
    };
    /**
     * 暂停
     */
    PolylineRoam.prototype.pause = function () {
        this.isPause = true;
    };
    /**
     * 恢复
     */
    PolylineRoam.prototype.resume = function () {
        this.isPause = false;
    };
    /**
     * 设置速度
     */
    PolylineRoam.prototype.setSpeed = function (speed) {
        this.speed = speed;
    };
    /**
     * 获取速度
     */
    PolylineRoam.prototype.getSpeed = function () {
        return this.speed;
    };
    /**
     * 设置头部移动比
     */
    PolylineRoam.prototype.setHeadMoveRate = function (rate) {
        this.headMoveRate = rate;
    };
    /**
     * 获取头部移动比
     */
    PolylineRoam.prototype.getHeadMoveRate = function () {
        return this.headMoveRate;
    };
    /**
     * 设置速度缩放
     * @param speedScale
     */
    PolylineRoam.prototype.setSpeedScale = function (speedScale) {
        if (speedScale < -1) {
            console.warn('速度缩放设置不正确');
            return;
        }
        this.speedScale = speedScale;
    };
    /**
     * 获取当前速度缩放
     */
    PolylineRoam.prototype.getSpeedScale = function () {
        return this.speedScale;
    };
    /**
     * 获取当前管道位置
     */
    PolylineRoam.prototype.getLocal = function () {
        return this.local;
    };
    /**
     * 添加位置监听
     * @param local 相对位置
     * @param listener 监听器
     */
    PolylineRoam.prototype.addLocalListener = function (local, listener) {
        this.localListeners.push({
            local: local,
            listener: listener,
        });
        // 从小到大排序
        this.localListeners.sort(function (a, b) {
            return a.local - b.local;
        });
    };
    /**
     * 设置视角与中心点距离缩放比
     * 如发现漫游过程为倒向行走，可加大缩放比
     * @param scalar
     */
    PolylineRoam.prototype.setCenterMultiplyScalar = function (scalar) {
        this.centerMultiplyScalar = scalar;
    };
    /**
     * 获取视角与中心点距离缩放比
     * @param scalar
     */
    PolylineRoam.prototype.getCenterMultiplyScalar = function (scalar) {
        return this.centerMultiplyScalar;
    };
    /**
     * 帧回调
     * @param dt
     * @returns
     */
    PolylineRoam.prototype.update = function (dt) {
        var _a;
        if (!this.isStart || this.isPause) {
            return;
        }
        var length = util_1.caluLineLength(this.polyline);
        // 步进
        this.local += (dt / 1000) * this.speed * this.speedScale;
        if (this.local > length) {
            this.local = length;
            this.isStart = false; //停止运行
        }
        var offset = util_1.caluLineOffset(this.polyline, this.local);
        offset.tangent.normalize().multiplyScalar(20);
        // 眼睛
        this.g3d.setEye(new ht.Math.Vector3().addVectors(offset.point, this.eyeOffset).toArray());
        // 中心点
        var nowCenter = new ((_a = ht.Math.Vector3).bind.apply(_a, __spreadArrays([void 0], this.g3d.getCenter())))();
        var targetCenter = new ht.Math.Vector3().addVectors(offset.point, offset.tangent).add(this.eyeOffset);
        var centerDis = targetCenter.distanceTo(nowCenter);
        var step = centerDis * this.headMoveRate; // * dt / 1000
        this.g3d.setCenter(nowCenter.add(targetCenter.sub(nowCenter).normalize().multiplyScalar(step)).toArray());
        // 处理位置监听
        this.handleLocalListeners();
    };
    /**
     * 处理位置事件派发
     */
    PolylineRoam.prototype.handleLocalListeners = function () {
        var l = this.localListeners[this.curLocalListenerIndex];
        if (!l) {
            this.curLocalListenerIndex = -1;
            return;
        }
        if (this.local >= l.local) {
            l.listener(l.local, this.curLocalListenerIndex, this);
            this.curLocalListenerIndex++;
        }
    };
    /**
     * 将小于当前位置的监听失效 更新游标
     */
    PolylineRoam.prototype.darkBeforeLocalListeners = function () {
        var _this = this;
        this.curLocalListenerIndex = 0;
        this.localListeners.forEach(function (item, idx) {
            if (item.local < _this.local) {
                _this.curLocalListenerIndex = idx + 1; //游标进位
            }
        });
        if (this.curLocalListenerIndex > this.localListeners.length - 1) { //处理游标溢出
            this.curLocalListenerIndex = -1;
        }
    };
    return PolylineRoam;
}());
exports.default = PolylineRoam;
