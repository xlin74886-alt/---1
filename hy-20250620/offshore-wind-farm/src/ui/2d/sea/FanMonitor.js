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
var player_1 = require("../../../util/player");
var config_1 = require("../../../config/config");
var interactive_1 = require("./interactive");
var SeaFanMonitor2D = /** @class */ (function (_super) {
    __extends(SeaFanMonitor2D, _super);
    /**
     * 海上监测
     * @param g2d
     */
    function SeaFanMonitor2D(g2d) {
        var _this = _super.call(this, g2d) || this;
        _this.url = 'displays/tenant/demo_WindEnergy/设计/海上单风机/监测.json';
        _this.key = 'seaFanMonitor2D';
        var notifier = player_1.default.getNotifier();
        notifier.add(function (e) {
        });
        return _this;
    }
    SeaFanMonitor2D.prototype.handleInteractive = function (e) {
        _super.prototype.handleInteractive.call(this, e);
        interactive_1.sameinteractive.apply(this, arguments);
    };
    SeaFanMonitor2D.prototype.onPostDeserialize = function (json, dm, view, list) {
        var _this = this;
        _super.prototype.onPostDeserialize.call(this, json, dm, view, list);
        interactive_1.samePostDeserialize.apply(this, arguments);
        setTimeout(function () {
            player_1.default.play(view, '边框动画');
            player_1.default.play(view, '元素出现', null, '元素出现', null, 3);
            player_1.default.addEvent('元素出现', function () {
                player_1.default.playSymbol(view, '不循环', null);
                player_1.default.playSymbol(view, '入场', null);
                if (config_1.default['update2d']) {
                    player_1.default.playSymbol(view, '循环', null);
                }
                NotifierManager_1.default.fire('monitorModule', null);
            });
        }, 50);
        dm.getDataByTag('fanList').a('ht.onSelectRow', function (row, data, view) {
            data.s('state', '收起');
            config_1.setConfig('fanName', row.label);
            _this.updateFanInfo();
        });
        dm.getDataByTag('fanPart').a('ht.onSelectRow', function (row, data, view) {
            data.s('state', '收起');
            var fanPart = dm.getDataByTag('fanPart');
            var source = fanPart.a('ht.dataSource');
            var index = fanPart.a('ht.selectedIndex')[0];
            config_1.setConfig('fanName', source[index].label);
            _this.updateFanInfo();
            var fanM = dm.getDataByTag('fanM');
            var mdMap = {
                'MDA': 'A叶片',
                'MDB': 'B叶片',
                'MDC': 'C叶片'
            };
            var mpMap = {
                'MP1': '迎风面',
                'MP2': '背风面',
                'MP3': '前缘',
                'MP4': '后缘'
            };
            var mqMap = {
                'MQ1': '叶尖',
                'MQ2': '中部上',
                'MQ3': '中部下',
                'MQ4': '根部'
            };
            var imageMap = {
                "MDAMP1MQ1": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP1MQ1.jpg",
                "MDCMP2MQ1": "assets/tenant/demo_WindEnergy/缺陷图片/MDCMP2MQ1.jpg",
                "MDBMP4MQ42": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ42.jpg",
                "MDBMP4MQ4": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ4.jpg",
                "MDBMP4MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ3.jpg",
                "MDBMP4MQ2": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ2.jpg",
                "MDBMP3MQ4": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP3MQ4.jpg",
                "MDBMP1MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP1MQ3.jpg",
                "MDAMP2MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP2MQ3.jpg",
                "MDAMP1MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP1MQ3.jpg"
            };
            var dataSource = fanPart.a('ht.dataSource') || [];
            var selectedIndex = fanPart.a('ht.selectedIndex')[0];
            var mddataSource = fanPart.a('md.ht.dataSource') || [];
            var mdselectedIndex = fanPart.a('md.ht.selectedIndex')[0];
            var mqdataSource = fanPart.a('mq.ht.dataSource') || [];
            var mqselectedIndex = fanPart.a('mq.ht.selectedIndex')[0];
            var mpdataSource = fanPart.a('mp.ht.dataSource') || [];
            var mpselectedIndex = fanPart.a('mp.ht.selectedIndex')[0];
            if (imageMap[mddataSource[mdselectedIndex].value + mpdataSource[mpselectedIndex].value + mqdataSource[mqselectedIndex].value]) {
                fanM.s('state', '显示');
            }
            else {
                fanM.s('state', null);
            }
        });
        if (config_1.default.from === '海上') {
            dm.getDataByTag('rightB').a('1639127105408493.text', '海缆监测');
        }
        else {
            dm.getDataByTag('rightB').a('1639127105408493.text', '集电线路');
        }
    };
    SeaFanMonitor2D.prototype.updateFanInfo = function () {
        var _a = this, dm = _a.dm, view = _a.view;
        var fan = config_1.default.fanList[config_1.default.fanName];
        var fanlist = dm.getDataByTag('fanList');
        NotifierManager_1.default.fire('setName', fan.name);
        var index = 0;
        var source = fanlist.a('ht.dataSource');
        config_1.setConfig('stateName', fan.stateName);
        source.forEach(function (e, i) {
            if (e.label === config_1.default.fanName) {
                index = i;
            }
        });
        fanlist.a('ht.selectedIndex', [index]);
        var fanPart = dm.getDataByTag('fanPart');
        fanPart.a('ht.selectedIndex', [index]);
        dm.getDataByTag('fanM').a('1645170530918943.code', fan.name);
    };
    SeaFanMonitor2D.prototype.getNode = function (tag) {
        return this.dm.getDataByTag(tag);
    };
    SeaFanMonitor2D.prototype.onSetup = function () {
        _super.prototype.onSetup.call(this);
        NotifierManager_1.default.add('showImageBoard', this.showImageBoard, this);
    };
    SeaFanMonitor2D.prototype.onTearDown = function () {
        _super.prototype.onTearDown.call(this);
        NotifierManager_1.default.remove('showImageBoard', this.showImageBoard, this);
    };
    /**
     * 展示缺陷图片
     * @param md
     * @param mp
     * @param mq
     */
    SeaFanMonitor2D.prototype.showImageBoard = function (_a) {
        var md = _a.md, mp = _a.mp, mq = _a.mq;
        var dm = this.dm;
        var mdMap = {
            'MDA': 'A叶片',
            'MDB': 'B叶片',
            'MDC': 'C叶片'
        };
        var mpMap = {
            'MP1': '迎风面',
            'MP2': '背风面',
            'MP3': '前缘',
            'MP4': '后缘'
        };
        var mqMap = {
            'MQ1': '叶尖',
            'MQ2': '中部上',
            'MQ3': '中部下',
            'MQ4': '根部'
        };
        var imageMap = {
            "MDAMP1MQ1": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP1MQ1.jpg",
            "MDCMP2MQ1": "assets/tenant/demo_WindEnergy/缺陷图片/MDCMP2MQ1.jpg",
            "MDBMP4MQ42": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ42.jpg",
            "MDBMP4MQ4": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ4.jpg",
            "MDBMP4MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ3.jpg",
            "MDBMP4MQ2": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ2.jpg",
            "MDBMP3MQ4": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP3MQ4.jpg",
            "MDBMP1MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP1MQ3.jpg",
            "MDAMP2MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP2MQ3.jpg",
            "MDAMP1MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP1MQ3.jpg"
        };
        var imageBoard = dm.getDataByTag('imageBoard');
        imageBoard.a('title', config_1.default.fanName + "-" + mdMap[md] + "-" + mqMap[mq] + "-" + mpMap[mp]);
        imageBoard.a('image', imageMap[md + mp + mq]);
        imageBoard.s('2d.visible', true);
    };
    return SeaFanMonitor2D;
}(View_1.default));
exports.default = SeaFanMonitor2D;
