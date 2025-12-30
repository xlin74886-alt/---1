"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var NotifierManager_1 = require("../util/NotifierManager");
var util_1 = require("../util/util");
var constant_1 = require("../util/constant");
var View = /** @class */ (function () {
    function View(view) {
        var _this = this;
        this.url = '';
        this.key = '';
        this.active = false;
        this.view = view;
        this.dm = view.dm();
        if (util_1.is2DView(view)) {
            NotifierManager_1.default.add(constant_1.EVENT_SWITCH_2D_VIEW, function (key) {
                _this.handleSwitch(key);
            });
        }
        if (util_1.is3DView(view)) {
            NotifierManager_1.default.add(constant_1.EVENT_SWITCH_3D_VIEW, function (key) {
                _this.handleSwitch(key);
            });
        }
    }
    View.prototype.handleSwitch = function (key) {
        if (key === this.key) {
            if (!this.active) {
                this.active = true;
                this.onSetup();
            }
            this.dm.clear();
            util_1.deserialize(this, this.url, this.onPostDeserialize.bind(this), false, true);
        }
        // 目前是这个场景，执行 tearDown
        else if (this.active) {
            this.onTearDown();
            this.active = false;
        }
    };
    /**
     * 加载这个场景前调用
     */
    View.prototype.onSetup = function () {
        this.view.mi(this.interactiveBefore, this);
        this.view.mp(this.handlePropertyChange, this);
        this.dm.md(this.handleDataPropertyChangeListener, this);
    };
    /**
     * 交互前处理
     * @param e
     */
    View.prototype.interactiveBefore = function (e) {
        if (e.event && !ht.Default.isLeftButton(e.event))
            return;
        this.handleInteractive(e);
    };
    /**
     * 离开这个场景时会调用
     */
    View.prototype.onTearDown = function () {
        this.view.umi(this.interactiveBefore, this);
        this.view.ump(this.handlePropertyChange, this);
        this.dm.umd(this.handleDataPropertyChangeListener, this);
    };
    /**
     * 加载完场景处理
     */
    View.prototype.onPostDeserialize = function (json, dm, view, list) {
    };
    /**
     * 有需要交互重写此方法
     */
    View.prototype.handleInteractive = function (e) {
        if (e.type === "data")
            if (e.kind === "onEnter") {
                this.view.getView().style.cursor = "pointer";
            }
            else if (e.kind === "onLeave") {
                this.view.getView().style.cursor = "default";
            }
    };
    /**
     * 监听视图组件属性变化
     */
    View.prototype.handlePropertyChange = function (e) { };
    View.prototype.handleDataPropertyChangeListener = function (e) {
    };
    return View;
}());
exports.default = View;
