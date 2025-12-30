import View from '../ui/View';

export const isFirefox = /firefox/.test(window.navigator.userAgent.toLowerCase());
export const {
    clone, startAnim, isArray, setPropertyValue, getPropertyValue, getShape3dModel, getImage, unionPoint, grow,
    toRoundedCorner, appendToScreen, removeHTML, toColorData, getDistance, isFunction, convertURL, xhrLoad, parse,
    getLineCacheInfo, getLineLength, getLineOffset
} = ht.Default;
export const PI = Math.PI;
export let isDoSymbolAnim = true

let opacityMap: any = {};
const optionProperties = ['shape3d', 'all', 'left', 'right', 'top', 'bottom', 'front', 'back', 'from', 'to'];
const nodeOpacity = 0.04;
export function saveNodeOpacity(dm: ht.DataModel, ignoreNode?: Array<ht.Data> | ht.Data) {
    const opacity = nodeOpacity
    dm.each(function (d: ht.Data) {
        const id = d.getId()
        if (!opacityMap[id]) {
            opacityMap[id] = clone(d.getStyleMap())
        } else if (d === ignoreNode) {
            d.setStyleMap(clone(opacityMap[id]))
        }

        if (isArray(ignoreNode)) {
            let array = <Array<ht.Data>>ignoreNode;
            if (array.indexOf(d) >= 0) return
        }
        else if (d === ignoreNode) {
            return
        }

        optionProperties.forEach(k => {
            d.s(k + '.opacity', opacity)
            d.s(k + '.transparent', true)
        })

        d.s({
            '3d.selectable': false,
            batch: undefined,
        })
    })
}

export function restoreNodeOpacity(dm: ht.DataModel) {
    dm.each((d: ht.Data) => {
        const style = opacityMap[d.getId()];
        d.setStyleMap(clone(style));
    });
}

/**
 * @description: 经纬度转换为3d坐标
 * @param {longitude,dimension,r} 经度 维度 地球模型半径
 * @return: [x,y,z] 3d坐标
 */
export function to3dPoint(longitude: number, dimension: number, r: number = 400) {
    let y = r * Math.sin((Math.PI / 180) * dimension);
    let temp = r * Math.cos((Math.PI / 180) * dimension);
    let x = temp * Math.sin((Math.PI / 180) * longitude);
    let z = temp * Math.cos((Math.PI / 180) * longitude);
    return [x, y, z];
}

export function formatDate(date: Date, formatStr: string) {
    let str = formatStr;
    let Week = ['日', '一', '二', '三', '四', '五', '六'];

    str = str.replace(/yyyy|YYYY/, date.getFullYear().toString());
    str = str.replace(/yy|YY/, (date.getFullYear() % 100) > 9 ? (date.getFullYear() % 100).toString() : '0' + (date.getFullYear() % 100));
    let month = date.getMonth() + 1;
    str = str.replace(/MM/, month > 9 ? month.toString() : '0' + month);
    str = str.replace(/M/g, month.toString());

    str = str.replace(/w|W/g, Week[date.getDay()]);

    str = str.replace(/dd|DD/, date.getDate() > 9 ? date.getDate().toString() : '0' + date.getDate());
    str = str.replace(/d|D/g, date.getDate().toString());

    let hour = date.getHours();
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
export let cacheMap: any = {};
export const deserialize = (function () {
    /**
     * 加载 json 并反序列化
     */
    return function (view: View, url: string, cb?: Function, notUseCache?: boolean, reset = true) {
        const cache = !notUseCache;
        
        let cacheContent: any;
        if (cache && cacheMap[url]) {
            view.view.deserialize(cacheMap[url], <any>{
                reset,
                finishFunc: (json: any, dm: ht.DataModel, view: ht.graph.GraphView | ht.graph3d.Graph3dView, list: ht.List) => {
                    if (isFunction(cb)) cb(json, dm, view, list, cache);
                }
            })
            return;
            // cacheContent = cacheMap[url];
        }

        xhrLoad(url, (t: string) => {
            const json = parse(t);
            if (!cacheContent) cacheMap[url] = json;
            // if (!view.active) return;
            // 不使用缓存，重新加载
            // console.log(cacheMap)
            view.view.deserialize(json, <any>{
                reset,
                finishFunc: (json: any, dm: ht.DataModel, view: ht.graph.GraphView | ht.graph3d.Graph3dView, list: ht.List) => {
                    if (isFunction(cb)) cb(json, dm, view, list, cache);
                }
            });
        });
    }
})();

const CHINA_CENTER = { x: 11131949, y: 3503549 },
    MAX_P = 139920037508;
// 经纬度转坐标
export function latLonToLogical(lon: number, lat: number) {
    lon *= 1;
    lat *= 1;
    let p = {
        x: 0,
        y: 0,
        e: 0
    };
    p.x = lon * MAX_P / 180.0;
    let y = Math.log(Math.tan((90.0 + lat) * Math.PI / 360.0)) / (Math.PI / 180.0);
    p.y = y * MAX_P / 180.0;
    p.x = p.x - CHINA_CENTER.x;
    p.y = p.y - CHINA_CENTER.y;
    p.x = p.x / 3000.0;
    p.y = p.y / 3000.0;
    p.y = 0 - p.y;
    return p;
}
// 坐标转经纬度
export function logicalToLonLat(p: Point) {
    p.y = 0 - p.y;
    p.y *= 3000.0;
    p.x *= 3000.0;
    p.x = p.x + CHINA_CENTER.x;
    p.y = p.y + CHINA_CENTER.y;
    let y = p.y * 180.0 / MAX_P;
    let lon = p.x * 180.0 / MAX_P;
    let lat = Math.atan(Math.pow(Math.E, y * (Math.PI / 180.0))) * 360.0 / Math.PI - 90;
    return {
        lon: parseFloat(lon.toFixed(6)) * 1,
        lat: parseFloat(lat.toFixed(6)) * 1
    }
}

/**
 * 判断是否是空对象
 * @param {Object} obj 
 */
export function isEmpty(obj: any) {
    return obj === null || obj === undefined;
}

/**
 * 返回一个指定范围内的随机数
 * @param {Number} min 最小值
 * @param {Number} [max] 最大值，如果不传则第一个参数为最大值，最小值默认0
 */
export const random = function (min: number, max?: number) {
    if (isEmpty(max)) {
        max = min;
        min = 0;
    }

    let range = max - min;
    return Math.random() * range + min;
}

/**
 * 获取 url 参数值
 */
export function getParam(name: string) {
    const reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
    const r = window.location.search.substr(1).match(reg);
    if (r != null)
        return decodeURIComponent(r[2]);
    return null;
}

/**
 * 判断是 2D 
 * @param view 
 * @returns 
 */
export function is2DView(view: ht.graph.GraphView | ht.graph3d.Graph3dView): view is ht.graph.GraphView {
    return view instanceof ht.graph.GraphView;
}
/**
 * 判断是 3D 
 * @param view 
 * @returns 
 */
export function is3DView(view: ht.graph.GraphView | ht.graph3d.Graph3dView): view is ht.graph3d.Graph3dView {
    return view instanceof ht.graph3d.Graph3dView;
}

const lineCaches: any = {};
function getLineCache(line: ht.Polyline) {
    let uuid = line._uuid;
    if (!uuid) {
        uuid = line._uuid = ht.Math.generateUUID();
    }
    let temp = lineCaches[uuid];
    if (!temp) {
        temp = getLineCacheInfo(line.getPoints(), line.getSegments());
        lineCaches[uuid] = temp;
    }
    return temp;
}
export function caluLineLength(line: ht.Polyline): number {
    let cache = getLineCache(line);
    return getLineLength(cache);
}

export function caluLineOffset(line: ht.Polyline, offset: number): { point: ht.Math.Vector3, tangent: ht.Math.Vector3 } {
    let cache = getLineCache(line);
    return getLineOffset(cache, offset)
}

export { Promise } from 'es6-promise';

let maskDiv: HTMLDivElement;
export function fadeMask(container: HTMLElement, type: string, finishFunc?: Function) {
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
        easing: (t) => t,
        finishFunc: () => {
            if (type === 'out') {
                maskDiv.style.display = 'none';
            }
            finishFunc && finishFunc();
        },
        action: (v) => {
            maskDiv.style.background = 'rgba(0,0,0,' + (type === 'in' ? v : 1 - v) + ')';
        }
    });
}