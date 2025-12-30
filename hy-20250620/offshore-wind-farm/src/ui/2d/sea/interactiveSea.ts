import event from "../../../util/NotifierManager";
import { EVENT_SWITCH_2D_VIEW, EVENT_SWITCH_3D_VIEW } from "../../../util/constant";
import { isDoSymbolAnim } from '../../../util/util';

import player from "../../../util/player";
import View from "../../View";
import config from "../../../config/config";

export const sameinteractive = function (e: HTInteractiveEvent) {
    const { kind, data, type } = e;
    const displayName = data ? data.getDisplayName() : undefined,
        parent = data ? data.getParent() : undefined,
        tag = data ? data.getTag() : undefined,
        parentTag = parent ? parent.getTag() : undefined;
    const { view } = this;

    if (kind === 'clickData') {
        if (tag === "changeWater") {
            event.fire('changeWater', true)
            return
        }
        if (parentTag === 'weatherButtons') {
            this.getNode('weatherImg').s('2d.visible', displayName === "雨天");
            player.remove('下雨')
            // console.log(displayName)
            if (displayName === '晴天') {
                data.a('dayType', data.a('dayType') === '黑夜' ? '白天' : '黑夜')
                if (data.a('dayType') === '白天') {
                    event.fire('setSunnyDay', true);
                    event.fire('setDay', true)
                }
                else {
                    event.fire('setNightDay', true);
                }

            }
            else if (displayName === "多云") {
                // console.log(12345)
                event.fire('setOvercastDay', true);
                this.dm.getDataByTag('晴天').a('dayType', '白天')
            }
            else if (displayName === "雨天") {
                player.play(view, '下雨', null, '下雨')
                event.fire('setOvercastDay', true);
                this.dm.getDataByTag('晴天').a('dayType', '白天')
            }
            return
        }
        if (parentTag === "change2Dbuttons") {
            let datas = {
                roamBtn: {
                    style: ht.Default.clone(this.dm.getDataByTag('roamBtn').getStyleMap()),
                    attr: ht.Default.clone(this.dm.getDataByTag('roamBtn').getAttrObject())
                },
                pauseBtn: {
                    style: ht.Default.clone(this.dm.getDataByTag('pauseBtn').getStyleMap()),
                    attr: ht.Default.clone(this.dm.getDataByTag('pauseBtn').getAttrObject())
                },
                stopBtn: {
                    style: ht.Default.clone(this.dm.getDataByTag('stopBtn').getStyleMap()),
                    attr: ht.Default.clone(this.dm.getDataByTag('stopBtn').getAttrObject())
                },
                initBtn: {
                    style: ht.Default.clone(this.dm.getDataByTag('initBtn').getStyleMap()),
                    attr: ht.Default.clone(this.dm.getDataByTag('initBtn').getAttrObject())
                },
                animName: this.animName
            }


            if (displayName === "安全管理按钮") {
                event.fire(EVENT_SWITCH_2D_VIEW, 'seaSafe2D')
            }
            else if (displayName === "生产管理") {
                event.fire(EVENT_SWITCH_2D_VIEW, 'seaProduction2D')
            }
            else if (displayName === "施工管理") {
                event.fire(EVENT_SWITCH_2D_VIEW, 'seaConstruction2D')
            }
            else if (displayName === "gis室") {
                event.fire(EVENT_SWITCH_2D_VIEW, 'seaBoosterStation2D')
                event.fire(EVENT_SWITCH_3D_VIEW, 'seaBoosterStationGIS3d')
                event.fire('currtSea3d', 'seaBoosterStationGIS3d')
            }

            if (displayName !== "gis室") {
                event.fire('changeButtonsState', datas)
            }
            return
        }

        if (parentTag === "bottomButtons") {
            if (data.s('2d.gray'))
                return

            if (displayName === "漫游动画") {
                this.dm.getDataByTag('pauseBtn').s('2d.gray', false)
                this.dm.getDataByTag('stopBtn').s('2d.gray', false)
                data.s('2d.gray', true)
                this.dm.getDataByTag('initBtn').s('2d.gray', true)
                this.isDoAnim = true
                this.animName = '漫游';
                event.fire('doSeaFans3DAinm', {
                    animName: this.animName,
                    type: 'beign'
                })
                return
            }
            if (displayName === "暂停动画") {
                let isAnim = false
                if (data.a('text').indexOf('暂停') > -1) {
                    isAnim = false;
                }
                else {
                    isAnim = true
                }
                data.a('text', isAnim ? '暂停动画' : '继续动画')

                event.fire('doSeaFans3DAinm', {
                    animName: this.animName,
                    type: 'pause',
                    isAnim
                })
                return
            }

            if (displayName === "停止动画") {
                this.dm.getDataByTag('pauseBtn').s('2d.gray', true)
                data.s('2d.gray', true)
                this.dm.getDataByTag('roamBtn').s('2d.gray', false)
                this.dm.getDataByTag('initBtn').s('2d.gray', false)
                this.dm.getDataByTag('pauseBtn').a('text', '暂停动画')
                this.isDoAnim = false;
                event.fire('doSeaFans3DAinm', {
                    animName: this.animName,
                    type: 'stop'
                })
                return
            }

            if (displayName === "初始视角") {
                event.fire('doSeaFans3DAinm', {
                    type: 'reset'
                })
                return
            }

        }

        if (tag === "switchSymbolAnim") {
            (<any>isDoSymbolAnim) = !isDoSymbolAnim
            if (isDoSymbolAnim) {
                player.playSymbol(view, '循环', null)
                player.playSymbol(view, '光点')

            }
            else {
                player.removeSymbolAnimation()
            }
        }


    }
    if (kind === 'onEnter' && type === 'data') {
        if (parent && parent.getTag() === 'change2Dbuttons') {
            data.s('state', '移动')
        }
        return
    }
    if (kind === 'onLeave' && type === 'data') {
        if (parent && parent.getTag() === 'change2Dbuttons') {
            data.s('state', '默认')
        }
        return
    }





}

