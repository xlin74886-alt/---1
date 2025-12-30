import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { fadeMask, formatDate } from '../../../util/util';
import { INDEX, EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
import player from '../../../util/player';
import config, { setConfig } from '../../../config/config';
import { sameinteractive, samePostDeserialize } from './interactive';

const stateColor: any = {
    '待机': 'rgb(226,250,87)',
    '离线': 'rgb(0,215,210)',
    '故障': 'rgb(255,45,0)',
    '并网': '#a0ecff'
}


export default class SeaFanProduction2D extends View {
    /**
     * 海上生产
     * @param g2d 
     */
    constructor(g2d: ht.graph.GraphView) {
        super(g2d);

        this.url = 'displays/tenant/demo_WindEnergy/设计/海上单风机/生产.json';
        this.key = 'seaFanProduction2D';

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

        let fan = config.fanList[config.fanName];

        dm.getDataByTag('name').a('1645600257452107.name', fan.name);
        dm.getDataByTag('name').a('1645600257452535.stateName', fan.stateName);
        dm.getDataByTag('name').a('1645600257452535.fanColor', stateColor[fan.stateName || '并网']);
        dm.getDataByTag('fanBase').a('1645605027284601.datatime',
            formatDate(new Date(fan.datetime), 'YYYY-MM-DD HH:mm:SS')
        );

        dm.getDataByTag('fanList').a('ht.onSelectRow', (row: any, data: ht.Node, view: ht.graph.GraphView) => {
            data.s('state', '收起');
            setConfig('fanName', row.label);
            this.updateFanInfo();
        });

        setTimeout(() => {
            player.play(view, '边框动画');
            player.play(view, '元素出现', null, '元素出现', null, 3);
            player.addEvent('元素出现', () => {
                player.playSymbol(view, '不循环', null);

                if (config['update2d']) {
                    player.playSymbol(view, '循环', null);
                }

                if (!config.initFan) {
                    event.fire('productModule', null);
                }
                else {
                    config.initFan = false;
                }
                this.updateFanInfo();
            })
        }, 50);

    }
    updateFanInfo() {
        const { dm, view } = this;
        let fan = config.fanList[config.fanName];
        let fanlist = dm.getDataByTag('fanList');
        dm.getDataByTag('name').a('1645600257452107.name', fan.name);
        dm.getDataByTag('name').a('1645600257452535.stateName', fan.stateName);
        dm.getDataByTag('name').a('1645600257452535.fanColor', stateColor[fan.stateName || '并网']);
        dm.getDataByTag('fanBase').a('1645605027284601.datatime',
            formatDate(new Date(fan.datetime), 'YYYY-MM-DD HH:mm:SS')
        );
        event.fire('setName', fan.name);
        let index = 0;
        let source: any[] = fanlist.a('ht.dataSource');
        setConfig('stateName', fan.stateName);
        source.forEach((e, i) => {
            if (e.label === config.fanName) {
                index = i;
            }
        });
        fanlist.a('ht.selectedIndex', [index]);
        if ((config.stateName === '并网' && config.fanState === 'off') || (config.stateName !== '并网' && config.fanState === 'on')) {
            view.fireInteractorEvent({
                kind: 'onDown',
                type: 'data',
                data: dm.getDataByTag('风机启停')
            });
        }
    }

    getNode(tag: string) {
        return this.dm.getDataByTag(tag) as ht.Node
    }
    onSetup() {
        super.onSetup();
        event.add('powerProcess', this.powerProcess, this);
    }
    onTearDown() {
        super.onTearDown();
        event.remove('powerProcess', this.powerProcess, this);
    }

    /**
    * 发电工艺
    */
    powerProcess(state: 'on' | 'off' = 'on') {
        const { view, dm } = this;
        if (state === 'on') {
            player.play(view, 'lighting04');
        }
    }
}