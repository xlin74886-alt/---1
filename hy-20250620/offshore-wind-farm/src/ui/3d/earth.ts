import Main from '../Main';
import View from '../View';
import { INDEX, EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../util/constant';
import event from '../../util/NotifierManager';
import player from '../../util/player';

export default class Earth3dView extends View {
    private _loaded: boolean;
    constructor(g3d: ht.graph3d.Graph3dView) {
        super(g3d);
       
        this.url = 'scenes/tenant/demo_WindEnergy/地球一级场景更新.json';
        this.key = 'earth3d';
    }
    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);
        const { kind, data, type } = e;
        const view = this.view as ht.graph3d.Graph3dView;
        const dm = this.dm;
        if (kind === 'clickData') {
            const displayName = data.getDisplayName();
            if (displayName === 'logo') {
                player.play(this.view, '开场logo消失');
                view.moveCamera([16.8,1946.4,3150.2], [16.8,1946.4,-378.8], {
                    duration: 1500
                });
                setTimeout(() => player.play(this.view, '摄像机'), 1550);
                ['盒子裁切', '环绕线1', '环绕线2', '地球自转', '环绕线自转'].forEach((s: string) => player.play(this.view, s));
                setTimeout(() => player.play(this.view, '地标出现'), 7500);
                setTimeout(() => player.play(this.view, '地标动画'), 8500);
                // 关闭 2d 底部托盘
                event.fire('toggleBottomVisible', false);
                return;
            }
            if (displayName === '地球表面') {
                view.moveCamera([195.5,2684,1917], [-38.8,1979.3,-211.6], {
                    duration: 1200
                });
                player.setCurrentFrame(this.view, '地球自转', null, 0);
                return;
            }
            if (['地标流光', '地标03', '地标01'].indexOf(displayName) > -1) {
                setTimeout(() => player.play(this.view, '流光'), 2000);
                player.play(this.view, '中国地图过度线');
                setTimeout(() => player.play(this.view, '中国地图呈现'), 500);
                setTimeout(() => player.play(this.view, '装饰环循环'), 0);
                setTimeout(() => player.play(this.view, '地标循环'), 0);
                player.play(this.view, '地标中国点击');
                view.moveCamera([331.5,2623.75,1430.3], [135.2,2269,-524.7], {
                    duration: 1500
                });
                // 禁止 3d 场景交互
                view.setRotatable(false);
                view.setZoomable(false);
                view.setPannable(false);
                view.setWalkable(false);
                view.setResettable(false);
                dm.getDataByTag('earthSurface').s('3d.selectable', false);
                return;
            }
            if (displayName === '中国地图表面_福建') {
                event.fire(EVENT_SWITCH_2D_VIEW, 'province2d');
                event.fire(EVENT_SWITCH_3D_VIEW, 'province3d');
                return;
            }
        }
        if (kind === 'onEnter' && type === 'data') {
            const displayName = data.getDisplayName();
            if (displayName === '中国地图表面_福建') {
                ['福建', '地标归一'].forEach((s: string) => player.play(this.view, s));
                player.pause('地标循环');
            }
        }
        if (kind === 'onLeave' && type === 'data') {
            const displayName = data.getDisplayName();
            if (displayName === '中国地图表面_福建') {
                ['福建', '地标归一'].forEach((s: string) => player.playBackward(this.view, s));
                player.resume('地标循环');
            }
        }
    }
    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView | ht.graph3d.Graph3dView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);
        
        if (this._loaded) {
            this.finishLoaded();
        }
        else {
            event.add('finishLoaded', () => {
                this._loaded = true;
                this.finishLoaded();
            });
        }
    }
    finishLoaded() {
        setTimeout(() => player.play(this.view, '开场logo1'), 2500);
        setTimeout(() => player.play(this.view, '开场logo1循环'), 2500);
        player.play(this.view, '星星移动');
        setTimeout(() => player.play(this.view, '开场转动镜头'), 3500);
    }
    onTearDown() {
        super.onTearDown();
        const view = this.view as ht.graph3d.Graph3dView;
        view.setRotatable(true);
        view.setZoomable(true);
        view.setPannable(true);
        view.setWalkable(true);
        view.setResettable(true);
    }
}