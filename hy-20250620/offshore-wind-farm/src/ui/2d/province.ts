import Main from '../Main';
import View from '../View';
import event from '../../util/NotifierManager';
import { INDEX, EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../util/constant';
import player from '../../util/player';

export default class Province2dView extends View {
    constructor(g2d: ht.graph.GraphView) {
        super(g2d);
      
        this.url = 'displays/tenant/demo_WindEnergy/设计/省份.json';
        this.key = 'province2d';
    }
    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);
        const { kind, data, type } = e;
        if (kind === 'clickData') {
            if (data && data.getTag() === 'toggleBtn') {
                data.s('state', data.s('state') === '风场信息' ? '节能减排' : '风场信息');
                const czxxNode = this.dm.getDataByTag('czxx'); // 场站信息面板
                const jnjpNode = this.dm.getDataByTag('jnjp'); // 节能减排面板
                czxxNode.s('2d.visible', data.s('state') === '风场信息');
                jnjpNode.s('2d.visible', data.s('state') !== '风场信息');
            }
            if (data && data.getDisplayName() === '返回上级') {
                event.fire(EVENT_SWITCH_2D_VIEW, 'earth2d');
                event.fire(EVENT_SWITCH_3D_VIEW, 'earth3d');
            }
        }
    }
    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);

        player.playSymbol(view, null, null);
        player.play(view, '边框动画');
        player.play(view, '切换按钮');
        player.play(view, '分割线出现');
        player.play(view, '左侧数据底板');
        player.play(view, '左侧图标出现');
    }
}