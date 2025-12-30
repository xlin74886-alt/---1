import event from "../../../util/NotifierManager";
import { EVENT_SWITCH_2D_VIEW, EVENT_SWITCH_3D_VIEW } from "../../../util/constant";
import player from "../../../util/player";
import config from "../../../config/config";

export const sameinteractive = function (e: HTInteractiveEvent) {
    const { kind, data, type } = e;
    const displayName = data ? data.getDisplayName() : undefined,
        parent = data ? data.getParent() : undefined,
        tag = data ? data.getTag() : undefined,
        parentTag = parent ? parent.getTag() : undefined;
    const { view, dm } = this;
    if (kind === 'clickData') {

        if (config.fanSplit === 'on' || dm.getDataByTag('发电工艺')?.s('state') === '选中') {
        }
        else {
            if (parentTag === "change2Dbuttons") {
                player.removeAll(this.view);
                player.removeSymbolAnimation();
                if (displayName === "监测") {
                    event.fire(EVENT_SWITCH_2D_VIEW, 'seaFanMonitor2D')
                }
                else if (displayName === "生产管理") {
                    event.fire(EVENT_SWITCH_2D_VIEW, 'seaFanProduction2D')
                }
                else if (displayName === "消防监测") {
                    event.fire(EVENT_SWITCH_2D_VIEW, 'seaFanFire2D')
                }
            }
        }


    }
    else if (kind === 'onEnter' && type === 'data') {
        if ((parent && parent.getTag() === 'change2Dbuttons') || tag === '开启数据刷新') {
            data.s('state', '移动');
        }
    }
    else if (kind === 'onLeave' && type === 'data') {
        if ((parent && parent.getTag() === 'change2Dbuttons') || tag === '开启数据刷新') {
            data.s('state', '默认');
        }
    }
    else if (kind === 'onDown' && type === 'data') {
        let state = data.s('state');
        if (tag === '风机启停') {
            data.s('state', state === '选中' ? '默认' : '选中');

            if (state === '选中') {
                event.fire('fanState', 'off');
                data.s('2d.gray', true);
            }
            else {
                event.fire('fanState', 'on');
                data.s('2d.gray', false);
            }
        }
        else if (tag === '线框模式') {

            if (config.fanSplit === 'on' || dm.getDataByTag('发电工艺')?.s('state') === '选中') {
                return;
            }
            data.s('state', state === '选中' ? '默认' : '选中');
            if (state === '选中') {

                event.fire('wfState', 'off');
                data.s('2d.gray', true);

                this.dm.getDataByTag('发电工艺')?.s('2d.visible', false);
                this.dm.getDataByTag('爆炸效果')?.s('2d.visible', false);
            }
            else {
                event.fire('wfState', 'on');
                data.s('2d.gray', false);

                this.dm.getDataByTag('发电工艺')?.s('2d.visible', true);
                this.dm.getDataByTag('爆炸效果')?.s('2d.visible', true);
            }
        }
        else if (tag === '机舱视角') {
            data.s('state', '选中');
            data.s('2d.gray', false);

            event.fire('engineRoomCamera', function () {
                data.s('state', state === '默认');
                data.s('2d.gray', true);
            });

        }
        else if (tag === '塔基内视角') {
            data.s('state', '选中');
            data.s('2d.gray', false);

            event.fire('towerBaseCamera', function () {
                data.s('state', state === '默认');
                data.s('2d.gray', true);
            });

        }
        else if (tag === '初始视角') {
            data.s('state', '选中');
            data.s('2d.gray', false);

            event.fire('defaultCamera', function () {
                data.s('state', state === '默认');
                data.s('2d.gray', true);
            });

        }
        else if (tag === '发电工艺') {
            if (config.fanSplit === 'on') {
                return;
            }

            data.s('state', state === '选中' ? '默认' : '选中');

            if (state === '选中') {
                event.fire('powerProcess', 'off');
                data.s('2d.gray', true);
            }
            else {
                event.fire('powerProcess', 'on');
                data.s('2d.gray', false);
            }
        }
        else if (tag === '爆炸效果') {

            if (dm.getDataByTag('发电工艺')?.s('state') === '选中') {
                return;
            }

            data.s('state', state === '选中' ? '默认' : '选中');

            if (state === '选中') {
                event.fire('fanSplit', 'off');
                data.s('2d.gray', true);
            }
            else {
                event.fire('fanSplit', 'on');
                data.s('2d.gray', false);
            }
        }

        else if (tag === 'back') {
            player.removeAll(this.view);
            player.removeAll(ht.animationplayer.g3d);
            player.removeSymbolAnimation();
            ht.animationplayer.player3d.getPlayer().removeAll(ht.animationplayer.g3d);
            if (config.from === '海上') {
                event.fire(EVENT_SWITCH_2D_VIEW, 'seaProduction2D');
                event.fire(EVENT_SWITCH_3D_VIEW, 'seaFans3D');
            }
            else {
                event.fire(EVENT_SWITCH_2D_VIEW, 'fanDark2d');
                event.fire(EVENT_SWITCH_3D_VIEW, 'fan3d');
            }
        }

        else if (tag === '开启数据刷新') {

            if (!data.s('2d.gray')) {
                data.s('2d.gray', true);
                config.update2d = false;
            }
            else {
                data.s('2d.gray', false);
                config.update2d = true;
            }

            if (config.update2d) {
                player.setSymbolRepeat(this.view, '循环', true);
                player.playSymbol(view, '循环', null);
            }
            else {
                player.removeSymbolAnimation();
                player.setSymbolCurrentFrame(view, '循环', null, 0);
            }
        }

    }
}

export const samePostDeserialize = function (json: any, dm: ht.DataModel, view: ht.graph.GraphView, list: ht.List) {

    if (config.from === '陆上') {
        dm.getDataByTag('change2Dbuttons').getChildren().each(e => {
            if (e.getDisplayName() === "监测") {
                e.s('2d.visible', false);
            }
        });
        dm.getDataByTag('fanBase')?.a({
            '1645605027284396.text2': '风力发电机',
            '1645605027285796.ctext': 'Hightopo-风电'
        });
    }

    dm.getDataByTag('风机启停')?.s('state', config['fanState'] === 'on' ? '选中' : '默认');
    dm.getDataByTag('线框模式')?.s('state', config['wfState'] === 'on' ? '选中' : '默认');
    dm.getDataByTag('发电工艺')?.s('state', config['powerProcess'] === 'on' ? '选中' : '默认');

    dm.getDataByTag('风机启停')?.s('2d.gray', config['fanState'] === 'on' ? false : true);
    dm.getDataByTag('线框模式')?.s('2d.gray', config['wfState'] === 'on' ? false : true);
    dm.getDataByTag('发电工艺')?.s('2d.gray', config['powerProcess'] === 'on' ? false : true);

    dm.getDataByTag('爆炸效果')?.s('state', config['fanSplit'] === 'on' ? '选中' : '默认');
    dm.getDataByTag('爆炸效果')?.s('2d.gray', config['fanSplit'] === 'on' ? false : true);

    dm.getDataByTag('开启数据刷新')?.s('2d.gray', !config['update2d']);

    dm.getDataByTag('机舱视角')?.s('2d.gray', true);
    dm.getDataByTag('塔基内视角')?.s('2d.gray', true);
    dm.getDataByTag('初始视角')?.s('2d.gray', true);

    let source = Object.values(config.fanList).map(e => {
        return {
            value: e.code,
            label: e.name
        }
    });
    let index = 0;
    source.forEach((e, i) => {
        if (e.label === config.fanName) {
            index = i;
        }
    });
    dm.getDataByTag('fanList')?.a('ht.selectedIndex', [index]);
    dm.getDataByTag('fanList')?.a('ht.dataSource', source);

    dm.getDataByTag('fanPart')?.a('ht.dataSource', source);
    dm.getDataByTag('fanPart')?.a('ht.selectedIndex', [index]);
    dm.getDataByTag('fanM')?.a('1645170530918943.code', config.fanName);

}