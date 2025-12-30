"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var NotifierManager = /** @class */ (function () {
    function NotifierManager() {
        this.eventMap = {};
    }
    NotifierManager.prototype.add = function (key, func, score, first) {
        var notify = this.eventMap[key];
        if (!notify)
            notify = this.eventMap[key] = new ht.Notifier();
        notify.add(func, score, first);
    };
    NotifierManager.prototype.remove = function (key, func, score) {
        var notify = this.eventMap[key];
        if (!notify)
            return;
        notify.remove(func, score);
    };
    NotifierManager.prototype.fire = function (key, e) {
        var notify = this.eventMap[key];
        if (!notify)
            return;
        notify.fire(e);
    };
    return NotifierManager;
}());
var event = new NotifierManager();
exports.default = event;
