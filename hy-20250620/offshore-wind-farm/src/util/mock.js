"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// import MockAdapter from "../../node_modules/axios-mock-adapter/types/index";
var axios_mock_adapter_1 = require("axios-mock-adapter");
var http_1 = require("./http");
var util_1 = require("./util");
var mock = new axios_mock_adapter_1.default(http_1.default);
var addGetAdapter = function (url, func) {
    mock.onGet(url).reply(function () { return [200, func()]; });
};
// 以下是模拟两个接口的示例
addGetAdapter('/tempData', function () {
    var now = Date.now();
    var data = [];
    for (var i = 0; i < 30; i++) {
        data.unshift({
            time: util_1.formatDate(new Date(now), 'HH:mm'),
            value: util_1.random(700, 1000) / 10 //Math.floor(Math.random() * 300 + 700) / 10,
        });
        now -= 1000 * 60;
    }
    return {
        data: data
    };
});
exports.default = mock;
// addGetAdapter('/faultList', () => {
//     return {
//         data: [
//         random(3),
//         random(10),
//         random(20)
//     ]};
// });
