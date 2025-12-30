import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { fadeMask,isDoSymbolAnim } from '../../../util/util';
import { INDEX, EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
import player from '../../../util/player';
import { sameinteractive } from './interactiveSea';


export default class SeaProduction2D extends View {
    animName = '左入-第一人称';
    isDoAnim = false;
    constructor(g2d: ht.graph.GraphView) {
        super(g2d);

        this.url = 'displays/tenant/demo_WindEnergy/设计/海上风场/2版/风场-生产.json';
        this.key = 'seaProduction2D';

        const notifier = player.getNotifier();


        notifier.add((e: any) => {
            // console.log(e)
            if (e.type === 'end')
                if (e.fileName === '漫游' && e.type === 'end') {
                    this.isDoAnim = false
                    this.dm.getDataByTag('pauseBtn').a('text', '暂停动画')
                    this.dm.getDataByTag('pauseBtn').s('2d.gray', true)
                    this.dm.getDataByTag('stopBtn').s('2d.gray', true)
                    this.dm.getDataByTag('roamBtn').s('2d.gray', false)
                    this.dm.getDataByTag('initBtn').s('2d.gray', false)
                }

        });

        event.add('changeButtonsState', (datas: any) => {
            this.animName = datas.animName
            setTimeout(() => {
                for (let key in datas) {
                    if (this.getNode(key)) {
                        this.getNode(key).s(datas[key].style)
                        this.getNode(key).a(datas[key].attr)
                    }

                }
            }, 0.5e3)

        })

        event.add('showPane', (key: any) => {
            this.getNode(key.key).a(key)

            if (!this.getNode(key.key).s('2d.visible')) {
                this.getNode(key.key).s('2d.visible', true)
                this.getNode(key.key === "collectorCircuit" ? "submarineCablePane" : "collectorCircuit").s('2d.visible', false)
            }
            player.setCurrentFrame(g2d, '弹出框', null, 0)
            player.play(g2d, '弹出框', this.getNode(key.key))
        })


    }
    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);
        sameinteractive.apply(this, arguments);
       
    }




    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);

        // player.resetDisplay();
        setTimeout(() => {
            player.play(view, '边框动画');
            player.play(view, '元素动画', null, '元素动画');
            player.play(view, '按钮出现')
            player.addEvent('元素动画', () => {
                player.playSymbol(view, '不循环', null);
                if(isDoSymbolAnim){
                    player.playSymbol(view, '循环', null);
                    player.playSymbol(view,'光点')
                }
            })
        }, 50)

        this.getNode('panes').eachChild((d: ht.Node) => {
            d.a('ht.close', (e: HTInteractiveEvent, data: ht.Node, g2d: ht.graph.GraphView) => {
                player.playBackward(g2d, '弹出框', data, '弹出框')
                player.addEvent('弹出框', () => {
                    data.s('2d.visible', false)
                })
            })
        })


    }


    getNode(tag: string) {
        return this.dm.getDataByTag(tag) as ht.Node
    }


    onTearDown() {
        player.removeAll(this.view)
        super.onTearDown();
    }
}