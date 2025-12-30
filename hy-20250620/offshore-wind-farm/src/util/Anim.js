"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var util_1 = require("./util");
var constant_1 = require("./constant");
var Anim = /** @class */ (function () {
    function Anim(dm) {
        this.dm = dm;
        this.defaultDuration = 1000;
        this.anims = [];
        this.dm.moveUp;
    }
    Anim.prototype.start = function () {
    };
    // 停止并清空
    Anim.prototype.clear = function () {
        this.anims.forEach(function (anim) {
            anim.pause();
        });
        this.anims = [];
    };
    // 所有动画停止pause
    Anim.prototype.stopAll = function () {
        this.anims.forEach(function (anim) {
            anim.stop();
        });
    };
    // 开启动画函数
    Anim.prototype.startAnim = function (option) {
        var _this = this;
        var optionFinishFunc = option.finishFunc;
        var anim;
        option.finishFunc = function () {
            optionFinishFunc && optionFinishFunc();
            _this.anims.splice(_this.anims.indexOf(anim), 1);
        };
        anim = util_1.startAnim(option);
        this.anims.push(anim);
        return anim;
    };
    // 根据节点类型设置数值
    Anim.prototype.setValue = function (data, accessType, name, value) {
        // 判断节点所属的类型，根据所属的类型来设定相应属性的值
        if (data instanceof ht.Data) {
            util_1.setPropertyValue(data, accessType, name, value);
        }
        else if (data instanceof ht.List) {
            data.each(function (d) {
                util_1.setPropertyValue(d, accessType, name, value);
            });
        }
        else if (util_1.isArray(data)) {
            data.forEach(function (d) {
                util_1.setPropertyValue(d, accessType, name, value);
            });
        }
    };
    /**
     * 淡入
     * @param {*} node
     * @param {*} duration
     */
    Anim.prototype.fadeIn = function (data, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    _this.setValue(data, constant_1.STYLE, 'opacity', v);
                }
            });
        });
    };
    /**
     * 淡出
     * @param {*} data
     * @param {*} duration
     */
    Anim.prototype.fadeOut = function (data, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    _this.setValue(data, constant_1.STYLE, 'opacity', 1 - v);
                }
            });
        });
    };
    // 裁剪过渡出现动画
    Anim.prototype.clipIn = function (data, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    // 根据节点属性值参数调用设定动画值的方法
                    _this.setValue(data, constant_1.STYLE, 'clip.percentage', v);
                }
            });
        });
    };
    // 裁剪过渡消失动画
    Anim.prototype.clipOut = function (data, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    _this.setValue(data, constant_1.STYLE, 'clip.percentage', 1 - v);
                }
            });
        });
    };
    // 放大过渡出现动画
    Anim.prototype.scaleIn = function (data, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    _this.setValue(data, null, 'scaleX', v);
                    _this.setValue(data, null, 'scaleY', v);
                }
            });
        });
    };
    // 放大过渡消失动画
    Anim.prototype.scaleOut = function (data, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    _this.setValue(data, null, 'scaleX', 1 - v);
                    _this.setValue(data, null, 'scaleY', 1 - v);
                }
            });
        });
    };
    // 数值过渡跳动增减动画
    Anim.prototype.fromTo = function (data, accessType, name, from, to, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            var range = to - from;
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    _this.setValue(data, accessType, name, from + v * range);
                }
            });
        });
    };
    // 整数（int）数值过渡跳动增减动画
    Anim.prototype.intFromTo = function (data, accessType, name, from, to, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            var range = to - from;
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    _this.setValue(data, accessType, name, parseInt((from + v * range).toString()));
                }
            });
        });
    };
    // 浮点型（float）数值过渡跳动增减动画
    Anim.prototype.floatFromTo = function (data, accessType, name, from, to, easing, duration, fixed) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        if (fixed === void 0) { fixed = 1; }
        return new util_1.Promise(function (resolve) {
            var range = to - from;
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    _this.setValue(data, accessType, name, parseFloat((from + v * range).toFixed(fixed)));
                }
            });
        });
    };
    // 整数数组（int Array）数值过渡跳动增减动画
    Anim.prototype.intArrayFromTo = function (data, accessType, name, fromArray, toArray, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            var rangeArray = fromArray.map(function (item, i) {
                return toArray[i] - item;
            });
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    var newData = fromArray.map(function (item, i) {
                        return parseInt((item + rangeArray[i] * v).toString());
                    });
                    _this.setValue(data, accessType, name, newData);
                }
            });
        });
    };
    // 平移动画
    Anim.prototype.move = function (data, from, to, easing, duration) {
        var _this = this;
        if (duration === void 0) { duration = this.defaultDuration; }
        return new util_1.Promise(function (resolve) {
            var rangeX = to.x - from.x, rangeY = to.y - from.y;
            _this.startAnim({
                duration: duration,
                easing: easing,
                finishFunc: function () {
                    resolve();
                },
                action: function (v) {
                    _this.setValue(data, null, 'x', from.x + v * rangeX);
                    _this.setValue(data, null, 'y', from.y + v * rangeY);
                }
            });
        });
    };
    // 随机整数取值
    Anim.prototype.randomInt = function (min, max) {
        if (max === undefined) {
            max = min;
            min = 0;
        }
        var range = max - min;
        return parseInt((Math.random() * range).toString()) + min;
    };
    /**
     * 旋转动画
     * @param {*} data
     * @param {*} step
     * @param {*} interval
     */
    Anim.prototype.keepRotation = function (data, step, interval) {
        var _this = this;
        if (interval === void 0) { interval = 50; }
        var currentRotation = 0, lastTime = new Date().getTime();
        return this.startAnim({
            frames: Infinity,
            interval: interval,
            action: function () {
                var time = new Date().getTime(), deltaTime = time - lastTime, offset = step * (deltaTime / interval);
                lastTime = time;
                currentRotation += offset;
                _this.setValue(data, null, 'rotation', currentRotation);
            }
        });
    };
    /**
     * 旋转动画
     * @param {*} data
     * @param {*} step
     * @param {*} interval
     */
    Anim.prototype.keepRotationZ = function (data, step, interval) {
        var _this = this;
        if (interval === void 0) { interval = 50; }
        var currentRotation = 0, lastTime = new Date().getTime();
        return this.startAnim({
            frames: Infinity,
            interval: interval,
            action: function () {
                var time = new Date().getTime(), deltaTime = time - lastTime, offset = step * (deltaTime / interval);
                lastTime = time;
                currentRotation += offset;
                _this.setValue(data, null, 'rotationZ', currentRotation);
            }
        });
    };
    /**
     * 三维y旋转动画
     * @param {*} data
     * @param {*} step
     * @param {*} interval
     */
    Anim.prototype.keepRotationY = function (data, step, interval) {
        var _this = this;
        if (interval === void 0) { interval = 50; }
        var currentRotation = 0, lastTime = new Date().getTime();
        return this.startAnim({
            frames: Infinity,
            interval: interval,
            action: function () {
                var time = new Date().getTime(), deltaTime = time - lastTime, offset = step * (deltaTime / interval);
                lastTime = time;
                currentRotation += offset;
                _this.setValue(data, null, 'rotationY', currentRotation);
            }
        });
    };
    /**
     * 三维x旋转动画
     * @param {*} data
     * @param {*} step
     * @param {*} interval
     */
    Anim.prototype.keepRotationX = function (data, step, interval) {
        var _this = this;
        if (interval === void 0) { interval = 50; }
        var currentRotation = 0, lastTime = new Date().getTime();
        return this.startAnim({
            frames: Infinity,
            interval: interval,
            action: function () {
                var time = new Date().getTime(), deltaTime = time - lastTime, offset = step * (deltaTime / interval);
                lastTime = time;
                currentRotation += offset;
                _this.setValue(data, null, 'rotationX', currentRotation);
            }
        });
    };
    // 在y轴方向以正弦曲线浮动
    Anim.prototype.keepFloat = function (data, fixY, offset) {
        if (offset === void 0) { offset = 10; }
        var v = Math.random();
        if (util_1.isEmpty(fixY)) {
            fixY = data.getElevation();
        }
        return this.startAnim({
            frames: Infinity,
            interval: 50,
            action: function () {
                data && data.setElevation(Math.sin(Math.PI * 2 * v) * offset + fixY);
                v += 0.01;
            }
        });
    };
    Anim.prototype.keepUOffset = function (data, step, interval) {
        if (interval === void 0) { interval = 50; }
        return this.startAnim({
            frames: Infinity,
            interval: interval,
            action: function () {
                var uv = (data.s('shape3d.uv.offset') || [0, 0]).slice(0);
                uv[0] += step;
                data.s('shape3d.uv.offset', uv);
            }
        });
    };
    Anim.prototype.keepTopUOffset = function (data, step, interval) {
        if (interval === void 0) { interval = 50; }
        return this.startAnim({
            frames: Infinity,
            interval: interval,
            action: function () {
                var uv = (data.s('top.uv.offset') || [0, 0]).slice(0);
                uv[0] += step;
                data.s('top.uv.offset', uv);
            }
        });
    };
    Anim.prototype.keepRingsOut = function (list) {
        return this.startAnim({
            frames: Infinity,
            interval: 60,
            action: function () {
                list.forEach(function (ring) {
                    var r = ring.getRotationY() || 0, scale = ring.getScaleX(), opacity = ring.s('shape3d.opacity') || 0;
                    scale += 0.1;
                    opacity = 1 - scale / 4 * 0.75;
                    scale = scale > 4 ? 0 : scale;
                    opacity = opacity > 1 ? 0 : opacity;
                    ring.s('shape3d.opacity', opacity);
                    ring.setScale(scale, scale);
                    ring.setRotationY(r - Math.PI / 20);
                });
            }
        });
    };
    Anim.prototype.keep3dOpacityPingpong = function (list) {
        return this.startAnim({
            frames: Infinity,
            interval: 60,
            action: function () {
                list.forEach(function (ring) {
                    var opacity = ring.s('shape3d.opacity') || 0;
                    if (ring._isSub) {
                        opacity -= 0.02;
                        if (opacity < 0) {
                            opacity = 0;
                            ring._isSub = false;
                        }
                    }
                    else {
                        opacity += 0.08;
                        if (opacity > 1) {
                            ring._isSub = true;
                        }
                    }
                    ring.s('shape3d.opacity', opacity);
                });
            }
        });
    };
    Anim.prototype.pipeRoam = function (pipe, view, finishFunc, duration) {
        var _this = this;
        if (duration === void 0) { duration = 5000; }
        return new util_1.Promise(function (resolve) {
            var length = view.getLineLength(pipe);
            _this.startAnim({
                duration: duration,
                finishFunc: finishFunc,
                action: function (v) {
                    var offset = view.getLineOffset(pipe, length * v), p = offset.point;
                    view.setEye([p.x, p.y, p.z]);
                }
            });
        });
    };
    /**
     * 3D 飞光，以一个节点为模板，在指定区域随机出现不断从下往上升起到消失
     * @param {*} grainTemp 模板节点，即单个飞光的节点
     * @param {*} area 三维区域，由 g3d.getBoundingBox(node) 获得的对象 { min: [x, y, z], max: [x, y, z] }
     * @param {*} speed 速度，倍数，比如 2 是原速度的两倍
     * @param {*} max 最大展示数量，值越大，越密集
     */
    Anim.prototype.keepGrainFly = function (grainTemp, boundingBox, speed, maxCount) {
        var _this = this;
        if (speed === void 0) { speed = 1; }
        if (maxCount === void 0) { maxCount = 20; }
        var pool = [], min = boundingBox.min, max = boundingBox.max, minX = min[0], minY = min[1], minZ = min[2], maxX = max[0], maxY = max[1], maxZ = max[2];
        for (var i = 0; i < maxCount; i++) {
            var grain = new ht.Node();
            grain.setStyleMap(util_1.clone(grainTemp.getStyleMap()));
            grain.setAttrObject(util_1.clone(grainTemp.getAttrObject()));
            grain.s3(grainTemp.s3());
            grain.setScale3d(grainTemp.getScale3d());
            grain.setAnchor3d(grainTemp.getAnchor3d());
            grain.s('3d.visible', false);
            this.dm.add(grain);
            pool.push(grain);
        }
        return this.startAnim({
            frames: Infinity,
            interval: 60,
            action: function () {
                pool.forEach(function (gn) {
                    if (!gn.s('3d.visible') && Math.random() < 0.08) {
                        gn.s('3d.visible', true);
                        gn.a('step', _this.randomInt(5, 15) * speed);
                        gn.s('shape3d.opacity', Math.random());
                        gn.p3([_this.randomInt(minX, maxX), minY, _this.randomInt(minZ, maxZ)]);
                        return;
                    }
                    if (gn.s('3d.visible')) {
                        var step = gn.a('step'), elevation = gn.getElevation() + step;
                        gn.setElevation(elevation);
                        if (elevation > maxY) {
                            gn.s('3d.visible', false);
                        }
                    }
                });
            }
        });
    };
    return Anim;
}());
exports.default = Anim;
