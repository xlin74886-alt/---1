"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.fadeMask = exports.caluLineOffset = exports.caluLineLength = exports.is3DView = exports.is2DView = exports.getParam = exports.random = exports.isEmpty = exports.logicalToLonLat = exports.latLonToLogical = exports.deserialize = exports.cacheMap = exports.formatDate = exports.to3dPoint = exports.restoreNodeOpacity = exports.saveNodeOpacity = exports.isDoSymbolAnim = exports.PI = exports.getLineOffset = exports.getLineLength = exports.getLineCacheInfo = exports.parse = exports.xhrLoad = exports.convertURL = exports.isFunction = exports.getDistance = exports.toColorData = exports.removeHTML = exports.appendToScreen = exports.toRoundedCorner = exports.grow = exports.unionPoint = exports.getImage = exports.getShape3dModel = exports.getPropertyValue = exports.setPropertyValue = exports.isArray = exports.startAnim = exports.clone = exports.isFirefox = void 0;
exports.isFirefox = /firefox/.test(window.navigator.userAgent.toLowerCase());
exports.clone = (_a = ht.Default, _a.clone), exports.startAnim = _a.startAnim, exports.isArray = _a.isArray, exports.setPropertyValue = _a.setPropertyValue, exports.getPropertyValue = _a.getPropertyValue, exports.getShape3dModel = _a.getShape3dModel, exports.getImage = _a.getImage, exports.unionPoint = _a.unionPoint, exports.grow = _a.grow, exports.toRoundedCorner = _a.toRoundedCorner, exports.appendToScreen = _a.appendToScreen, exports.removeHTML = _a.removeHTML, exports.toColorData = _a.toColorData, exports.getDistance = _a.getDistance, exports.isFunction = _a.isFunction, exports.convertURL = _a.convertURL, exports.xhrLoad = _a.xhrLoad, exports.parse = _a.parse, exports.getLineCacheInfo = _a.getLineCacheInfo, exports.getLineLength = _a.getLineLength, exports.getLineOffset = _a.getLineOffset;
exports.PI = Math.PI;
exports.isDoSymbolAnim = true;
var opacityMap = {};
var optionProperties = ['shape3d', 'all', 'left', 'right', 'top', 'bottom', 'front', 'back', 'from', 'to'];
var nodeOpacity = 0.04;
function saveNodeOpacity(dm, ignoreNode) {
    var opacity = nodeOpacity;
    dm.each(function (d) {
        var id = d.getId();
        if (!opacityMap[id]) {
            opacityMap[id] = exports.clone(d.getStyleMap());
        }
        else if (d === ignoreNode) {
            d.setStyleMap(exports.clone(opacityMap[id]));
        }
        if (exports.isArray(ignoreNode)) {
            var array = ignoreNode;
            if (array.indexOf(d) >= 0)
                return;
        }
        else if (d === ignoreNode) {
            return;
        }
        optionProperties.forEach(function (k) {
            d.s(k + '.opacity', opacity);
            d.s(k + '.transparent', true);
        });
        d.s({
            '3d.selectable': false,
            batch: undefined,
        });
    });
}
exports.saveNodeOpacity = saveNodeOpacity;
function restoreNodeOpacity(dm) {
    dm.each(function (d) {
        var style = opacityMap[d.getId()];
        d.setStyleMap(exports.clone(style));
    });
}
exports.restoreNodeOpacity = restoreNodeOpacity;
/**
 * @description: 经纬度转换为3d坐标
 * @param {longitude,dimension,r} 经度 维度 地球模型半径
 * @return: [x,y,z] 3d坐标
 */
function to3dPoint(longitude, dimension, r) {
    if (r === void 0) { r = 400; }
    var y = r * Math.sin((Math.PI / 180) * dimension);
    var temp = r * Math.cos((Math.PI / 180) * dimension);
    var x = temp * Math.sin((Math.PI / 180) * longitude);
    var z = temp * Math.cos((Math.PI / 180) * longitude);
    return [x, y, z];
}
exports.to3dPoint = to3dPoint;
function formatDate(date, formatStr) {
    var str = formatStr;
    var Week = ['日', '一', '二', '三', '四', '五', '六'];
    str = str.replace(/yyyy|YYYY/, date.getFullYear().toString());
    str = str.replace(/yy|YY/, (date.getFullYear() % 100) > 9 ? (date.getFullYear() % 100).toString() : '0' + (date.getFullYear() % 100));
    var month = date.getMonth() + 1;
    str = str.replace(/MM/, month > 9 ? month.toString() : '0' + month);
    str = str.replace(/M/g, month.toString());
    str = str.replace(/w|W/g, Week[date.getDay()]);
    str = str.replace(/dd|DD/, date.getDate() > 9 ? date.getDate().toString() : '0' + date.getDate());
    str = str.replace(/d|D/g, date.getDate().toString());
    var hour = date.getHours();
    str = str.replace(/HH/, hour > 9 ? hour.toString() : '0' + hour);
    str = str.replace(/H/g, hour.toString());
    str = str.replace(/A/g, hour >= 12 ? 'PM' : 'AM');
    str = str.replace(/Aa/g, hour >= 12 ? 'pm' : 'am');
    hour = hour > 12 ? hour % 12 : hour;
    str = str.replace(/hh/, hour > 9 ? hour.toString() : '0' + hour);
    str = str.replace(/h/g, hour.toString());
    str = str.replace(/mm/, date.getMinutes() > 9 ? date.getMinutes().toString() : '0' + date.getMinutes());
    str = str.replace(/m/g, date.getMinutes().toString());
    str = str.replace(/ss|SS/, date.getSeconds() > 9 ? date.getSeconds().toString() : '0' + date.getSeconds());
    str = str.replace(/s|S/g, date.getSeconds().toString());
    return str;
}
exports.formatDate = formatDate;
exports.cacheMap = {};
exports.deserialize = (function () {
    /**
     * 加载 json 并反序列化
     */
    return function (view, url, cb, notUseCache, reset) {
        if (reset === void 0) { reset = true; }
        var cache = !notUseCache;
        var cacheContent;
        if (cache && exports.cacheMap[url]) {
            view.view.deserialize(exports.cacheMap[url], {
                reset: reset,
                finishFunc: function (json, dm, view, list) {
                    if (exports.isFunction(cb))
                        cb(json, dm, view, list, cache);
                }
            });
            return;
            // cacheContent = cacheMap[url];
        }
        exports.xhrLoad(url, function (t) {
            var json = exports.parse(t);
            if (!cacheContent)
                exports.cacheMap[url] = json;
            // if (!view.active) return;
            // 不使用缓存，重新加载
            // console.log(cacheMap)
            view.view.deserialize(json, {
                reset: reset,
                finishFunc: function (json, dm, view, list) {
                    if (exports.isFunction(cb))
                        cb(json, dm, view, list, cache);
                }
            });
        });
    };
})();
var CHINA_CENTER = { x: 11131949, y: 3503549 }, MAX_P = 139920037508;
// 经纬度转坐标
function latLonToLogical(lon, lat) {
    lon *= 1;
    lat *= 1;
    var p = {
        x: 0,
        y: 0,
        e: 0
    };
    p.x = lon * MAX_P / 180.0;
    var y = Math.log(Math.tan((90.0 + lat) * Math.PI / 360.0)) / (Math.PI / 180.0);
    p.y = y * MAX_P / 180.0;
    p.x = p.x - CHINA_CENTER.x;
    p.y = p.y - CHINA_CENTER.y;
    p.x = p.x / 3000.0;
    p.y = p.y / 3000.0;
    p.y = 0 - p.y;
    return p;
}
exports.latLonToLogical = latLonToLogical;
// 坐标转经纬度
function logicalToLonLat(p) {
    p.y = 0 - p.y;
    p.y *= 3000.0;
    p.x *= 3000.0;
    p.x = p.x + CHINA_CENTER.x;
    p.y = p.y + CHINA_CENTER.y;
    var y = p.y * 180.0 / MAX_P;
    var lon = p.x * 180.0 / MAX_P;
    var lat = Math.atan(Math.pow(Math.E, y * (Math.PI / 180.0))) * 360.0 / Math.PI - 90;
    return {
        lon: parseFloat(lon.toFixed(6)) * 1,
        lat: parseFloat(lat.toFixed(6)) * 1
    };
}
exports.logicalToLonLat = logicalToLonLat;
/**
 * 判断是否是空对象
 * @param {Object} obj
 */
function isEmpty(obj) {
    return obj === null || obj === undefined;
}
exports.isEmpty = isEmpty;
/**
 * 返回一个指定范围内的随机数
 * @param {Number} min 最小值
 * @param {Number} [max] 最大值，如果不传则第一个参数为最大值，最小值默认0
 */
exports.random = function (min, max) {
    if (isEmpty(max)) {
        max = min;
        min = 0;
    }
    var range = max - min;
    return Math.random() * range + min;
};
/**
 * 获取 url 参数值
 */
function getParam(name) {
    var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
    var r = window.location.search.substr(1).match(reg);
    if (r != null)
        return decodeURIComponent(r[2]);
    return null;
}
exports.getParam = getParam;
/**
 * 判断是 2D
 * @param view
 * @returns
 */
function is2DView(view) {
    return view instanceof ht.graph.GraphView;
}
exports.is2DView = is2DView;
/**
 * 判断是 3D
 * @param view
 * @returns
 */
function is3DView(view) {
    return view instanceof ht.graph3d.Graph3dView;
}
exports.is3DView = is3DView;
var lineCaches = {};
function getLineCache(line) {
    var uuid = line._uuid;
    if (!uuid) {
        uuid = line._uuid = ht.Math.generateUUID();
    }
    var temp = lineCaches[uuid];
    if (!temp) {
        temp = exports.getLineCacheInfo(line.getPoints(), line.getSegments());
        lineCaches[uuid] = temp;
    }
    return temp;
}
function caluLineLength(line) {
    var cache = getLineCache(line);
    return exports.getLineLength(cache);
}
exports.caluLineLength = caluLineLength;
function caluLineOffset(line, offset) {
    var cache = getLineCache(line);
    return exports.getLineOffset(cache, offset);
}
exports.caluLineOffset = caluLineOffset;
var es6_promise_1 = require("es6-promise");
Object.defineProperty(exports, "Promise", { enumerable: true, get: function () { return es6_promise_1.Promise; } });
var maskDiv;
function fadeMask(container, type, finishFunc) {
    if (!maskDiv) {
        maskDiv = document.createElement('div');
        maskDiv.style.position = 'absolute';
        maskDiv.style.top = '0';
        maskDiv.style.bottom = '0';
        maskDiv.style.left = '0';
        maskDiv.style.right = '0';
        container.appendChild(maskDiv);
    }
    maskDiv.style.display = 'block';
    ht.Default.startAnim({
        duration: 1000,
        easing: function (t) { return t; },
        finishFunc: function () {
            if (type === 'out') {
                maskDiv.style.display = 'none';
            }
            finishFunc && finishFunc();
        },
        action: function (v) {
            maskDiv.style.background = 'rgba(0,0,0,' + (type === 'in' ? v : 1 - v) + ')';
        }
    });
}
exports.fadeMask = fadeMask;
