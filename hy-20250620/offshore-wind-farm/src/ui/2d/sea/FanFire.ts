import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { fadeMask } from '../../../util/util';
import { INDEX, EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
import player from '../../../util/player';
import config from '../../../config/config';
import { sameinteractive, samePostDeserialize } from './interactive';


export default class SeaFanFire2D extends View {
    /**
     * 海上消防
     * @param g2d 
     */
    constructor(g2d: ht.graph.GraphView) {
        super(g2d);

        this.url = 'displays/tenant/demo_WindEnergy/设计/海上单风机/消防.json';
        this.key = 'seaFanFire2D';

        const notifier = player.getNotifier();


        notifier.add((e: any) => {


        });


    }
    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);

        sameinteractive.apply(this, arguments);

    }

    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);
        samePostDeserialize.apply(this, arguments);

        dm.getDataByTag('线框模式')?.s('2d.visible', false);
        dm.getDataByTag('风机启停')?.s('2d.visible', false);

        setTimeout(() => {
            player.play(view, '边框动画');
            player.play(view, '元素出现', null, '元素出现', null, 3);
            player.addEvent('元素出现', () => {
                player.playSymbol(view, '不循环', null);
                if (config['update2d']) {
                    player.playSymbol(view, '循环', null);
                }
                event.fire('fireModule', null);
            })
        }, 50);
    }

    getNode(tag: string) {
        return this.dm.getDataByTag(tag) as ht.Node;
    }

    onTearDown() {
        super.onTearDown();
    }
}