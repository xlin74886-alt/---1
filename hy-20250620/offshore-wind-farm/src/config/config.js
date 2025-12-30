"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setConfig = void 0;
var util_1 = require("../util/util");
var fanList = {
    "G1001": {
        "name": "G1001",
        "code": "G1001",
        "datetime": "2017/5/20 20:01:40",
        "stateName": "并网"
    },
    "G1002": {
        "name": "G1002",
        "code": "G1002",
        "datetime": "2018/5/1 21:05:00",
        "stateName": "并网"
    },
    "G1003": {
        "name": "G1003",
        "code": "G1003",
        "datetime": "2017/8/21 14:25:00",
        "stateName": "并网"
    },
    "G1004": {
        "name": "G1004",
        "code": "G1004",
        "datetime": "2019/1/29 15:26:40",
        "stateName": "故障"
    },
    "G1005": {
        "name": "G1005",
        "code": "G1005",
        "datetime": "2017/7/26 07:10:00",
        "stateName": "并网"
    },
    "G1006": {
        "name": "G1006",
        "code": "G1006",
        "datetime": "2018/9/1 14:55:00",
        "stateName": "并网"
    },
    "G1007": {
        "name": "G1007",
        "code": "G1007",
        "datetime": "2019/7/15 11:01:40",
        "stateName": "并网"
    },
    "G1008": {
        "name": "G1008",
        "code": "G1008",
        "datetime": "2017/3/24 03:15:00",
        "stateName": "故障"
    },
    "G1009": {
        "name": "G1009",
        "code": "G1009",
        "datetime": "2018/4/9 23:06:40",
        "stateName": "并网"
    },
    "G1010": {
        "name": "G1010",
        "code": "G1010",
        "datetime": "2019/1/24 22:58:20",
        "stateName": "并网"
    },
    "G1011": {
        "name": "G1011",
        "code": "G1011",
        "datetime": "2017/1/18 14:08:20",
        "stateName": "并网"
    },
    "G1012": {
        "name": "G1012",
        "code": "G1012",
        "datetime": "2016/10/23 09:45:00",
        "stateName": "并网"
    },
    "G1013": {
        "name": "G1013",
        "code": "G1013",
        "datetime": "2019/4/21 12:18:20",
        "stateName": "离线"
    },
    "G1014": {
        "name": "G1014",
        "code": "G1014",
        "datetime": "2016/8/2 10:16:40",
        "stateName": "并网"
    },
    "G1015": {
        "name": "G1015",
        "code": "G1015",
        "datetime": "2016/8/28 23:20:00",
        "stateName": "并网"
    },
    "G1016": {
        "name": "G1016",
        "code": "G1016",
        "datetime": "2016/10/2 12:06:40",
        "stateName": "并网"
    },
    "G1017": {
        "name": "G1017",
        "code": "G1017",
        "datetime": "2017/11/14 22:15:00",
        "stateName": "并网"
    },
    "G1018": {
        "name": "G1018",
        "code": "G1018",
        "datetime": "2016/8/17 20:35:00",
        "stateName": "并网"
    },
    "G1019": {
        "name": "G1019",
        "code": "G1019",
        "datetime": "2017/9/22 14:33:20",
        "stateName": "待机"
    },
    "G1020": {
        "name": "G1020",
        "code": "G1020",
        "datetime": "2019/11/25 14:11:40",
        "stateName": "并网"
    },
    "G1021": {
        "name": "G1021",
        "code": "G1021",
        "datetime": "2019/6/30 16:28:20",
        "stateName": "待机"
    },
    "G1022": {
        "name": "G1022",
        "code": "G1022",
        "datetime": "2018/7/8 07:51:40",
        "stateName": "并网"
    },
    "G1023": {
        "name": "G1023",
        "code": "G1023",
        "datetime": "2019/9/17 02:33:20",
        "stateName": "并网"
    },
    "G1024": {
        "name": "G1024",
        "code": "G1024",
        "datetime": "2019/5/27 17:36:40",
        "stateName": "并网"
    },
    "G1025": {
        "name": "G1025",
        "code": "G1025",
        "datetime": "2019/11/12 06:58:20",
        "stateName": "并网"
    },
    "G1026": {
        "name": "G1026",
        "code": "G1026",
        "datetime": "2017/10/26 20:31:40",
        "stateName": "并网"
    },
    "G1027": {
        "name": "G1027",
        "code": "G1027",
        "datetime": "2018/8/17 00:10:00",
        "stateName": "并网"
    },
    "G1028": {
        "name": "G1028",
        "code": "G1028",
        "datetime": "2017/10/4 03:50:00",
        "stateName": "并网"
    },
    "G1029": {
        "name": "G1029",
        "code": "G1029",
        "datetime": "2016/7/10 05:55:00",
        "stateName": "并网"
    },
    "G1030": {
        "name": "G1030",
        "code": "G1030",
        "datetime": "2019/6/1 02:51:40",
        "stateName": "并网"
    },
    "G1032": {
        "name": "G1032",
        "code": "G1032",
        "datetime": "2016/4/5 18:58:20",
        "stateName": "停机"
    },
    "G1031": {
        "name": "G1031",
        "code": "G1031",
        "datetime": "2018/3/24 04:08:20",
        "stateName": "停机"
    },
    "G1033": {
        "name": "G1033",
        "code": "G1033",
        "datetime": "2016/10/21 10:50:00",
        "stateName": "并网"
    },
    "G1034": {
        "name": "G1034",
        "code": "G1034",
        "datetime": "2018/8/11 23:51:40",
        "stateName": "并网"
    },
    "G1035": {
        "name": "G1035",
        "code": "G1035",
        "datetime": "2018/6/28 06:11:40",
        "stateName": "并网"
    },
    "G1036": {
        "name": "G1036",
        "code": "G1036",
        "datetime": "2016/7/17 13:51:40",
        "stateName": "并网"
    },
    "G1037": {
        "name": "G1037",
        "code": "G1037",
        "datetime": "2017/6/8 23:06:40",
        "stateName": "并网"
    },
    "G1038": {
        "name": "G1038",
        "code": "G1038",
        "datetime": "2016/6/9 00:41:40",
        "stateName": "并网"
    },
    "G1039": {
        "name": "G1039",
        "code": "G1039",
        "datetime": "2018/4/20 11:58:20",
        "stateName": "并网"
    },
    "G1040": {
        "name": "G1040",
        "code": "G1040",
        "datetime": "2019/9/24 18:25:00",
        "stateName": "并网"
    },
    "G1041": {
        "name": "G1041",
        "code": "G1041",
        "datetime": "2017/1/3 08:56:40",
        "stateName": "并网"
    },
    "G1042": {
        "name": "G1042",
        "code": "G1042",
        "datetime": "2018/4/27 17:15:00",
        "stateName": "并网"
    },
    "G1043": {
        "name": "G1043",
        "code": "G1043",
        "datetime": "2017/6/28 10:20:00",
        "stateName": "并网"
    },
    "G1044": {
        "name": "G1044",
        "code": "G1044",
        "datetime": "2017/10/9 11:28:20",
        "stateName": "并网"
    },
    "G1045": {
        "name": "G1045",
        "code": "G1045",
        "datetime": "2016/10/29 22:46:40",
        "stateName": "并网"
    },
    "G1046": {
        "name": "G1046",
        "code": "G1046",
        "datetime": "2016/8/10 19:25:00",
        "stateName": "并网"
    },
    "G1047": {
        "name": "G1047",
        "code": "G1047",
        "datetime": "2019/2/27 16:30:00",
        "stateName": "并网"
    },
    "G1048": {
        "name": "G1048",
        "code": "G1048",
        "datetime": "2019/7/31 12:48:20",
        "stateName": "并网"
    },
    "G1049": {
        "name": "G1049",
        "code": "G1049",
        "datetime": "2016/9/7 04:48:20",
        "stateName": "并网"
    },
    "G1050": {
        "name": "G1050",
        "code": "G1050",
        "datetime": "2017/2/22 01:13:20",
        "stateName": "并网"
    }
};
var config = {
    fanType: '海上',
    fanState: 'off',
    wfState: 'on',
    fanName: 'G1001',
    stateName: '并网',
    fanColor: null,
    fanSplit: 'off',
    fanList: fanList,
    from: '海上',
    initFan: true,
    update2d: true
};
var htconfig = window.htconfig;
if (htconfig && htconfig.Project) {
    config = util_1.clone(htconfig.Project);
}
if (!config.baseURL) {
    config.baseURL = location.origin;
}
exports.default = config;
exports.setConfig = function (key, value) {
    var cc;
    if (typeof key === 'object') {
        cc = key;
    }
    else if (typeof key === 'string') {
        cc = {};
        cc[key] = value;
    }
    if (cc) {
        for (var key_1 in cc) {
            var item = cc[key_1];
            if (typeof item === 'object') {
                if (!config[key_1]) {
                    config[key_1] = {};
                }
                for (var k2 in item) {
                    config[key_1][k2] = item[k2];
                }
            }
            else {
                config[key_1] = item;
            }
        }
    }
};
