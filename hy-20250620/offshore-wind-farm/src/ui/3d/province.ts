import Main from '../Main';
import View from '../View';
import event from '../../util/NotifierManager';
import { EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../util/constant';
import player from '../../util/player';

let isEnterTo = false;
export default class Province3dView extends View {
    constructor(g3d: ht.graph3d.Graph3dView) {
        super(g3d);
       
        this.url = 'scenes/tenant/demo_WindEnergy/福建省.json';
        this.key = 'province3d';
    }
    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);
        const { kind, data, type } = e;
        const view = this.view as ht.graph3d.Graph3dView;
        const dm = this.dm;
        if (kind === 'clickData') {
            const displayName = data.getDisplayName();
            if (displayName === '风机logo机身') {
                setTimeout(() => player.play(this.view, '屏幕出现'), 0);
                setTimeout(() => player.play(this.view, '屏幕流动'), 2900);
                setTimeout(() => player.play(this.view, '面板'), 3000);
                setTimeout(() => player.play(this.view, '屏幕播报流光'), 500);
                ['扇叶转动01', '底座移动散开', '流光'].forEach((s: string) => player.play(this.view, s));
                player.remove('底座循环动画');
                view.moveCamera([4288.2,1926.4,1914.2], [-3422,-1390,-4955.5], {
                    duration: 5000
                });
                view.setRotatable(false);
                view.setZoomable(false);
                view.setPannable(false);
                view.setWalkable(false);
                view.setResettable(false);
            }
        }
        if (kind === 'doubleClickData') {
            const displayName = data.getDisplayName();
            if (displayName === '风机logo机身') {
                event.fire(EVENT_SWITCH_2D_VIEW, 'centerControll2d');
                event.fire(EVENT_SWITCH_3D_VIEW, 'centerControll3d');
            }
        }
        if (kind === 'onEnter' && type === 'data') {
            const displayName = data.getDisplayName();
            if (displayName === '风机logo机身') {
                view.getView().style.cursor = 'pointer';
            }
            if (displayName === '福州市' && !isEnterTo) {
                player.play(view, '福州市上升');
                setTimeout(() => player.play(view, '风机出现'), 1000);
                setTimeout(() => player.play(view, '底座循环动画'), 2000);
                isEnterTo = true;
            }
        }
        if (kind === 'onLeave' && type === 'data') {
            const displayName = data.getDisplayName();
            if (displayName === '风机logo机身') {
                view.getView().style.cursor = 'default';
            }
        }
    }
    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph3d.Graph3dView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);

        setTimeout(() => player.play(view, '福建省出现'), 2500);
        setTimeout(() => player.play(view, '边缘呼吸'), 4500);
        player.play(view, '地板移动');
        view.moveCamera([1731.5,2048.5,6138.85], [51.6,-904,-3094], {
            duration: 3000
        });
    }
   
    onTearDown() {
        super.onTearDown();
        isEnterTo = false;
        const view = this.view as ht.graph3d.Graph3dView;
        view.setRotatable(true);
        view.setZoomable(true);
        view.setPannable(true);
        view.setWalkable(true);
        view.setResettable(true);
    }
}