import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { fadeMask, formatDate,isDoSymbolAnim } from '../../../util/util';
import { INDEX, EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
import player from '../../../util/player';
import { sameinteractive } from './interactiveSea';


export default class SeaSafe2D extends View {
    animName = '左入-第一人称';
    isDoAnim = false;
    changeButtonsState: any;
    _getTime: number;
    constructor(g2d: ht.graph.GraphView) {
        super(g2d);

        this.url = 'displays/tenant/demo_WindEnergy/设计/海上风场/2版/风场-安全.json';
        this.key = 'seaSafe2D';

        const notifier = player.getNotifier();


        notifier.add((e: any) => {
            if (e.type === "end") {
                if (e.fileName === "视频") {
                    this.getNode('videoBig') && this.getNode('videoBig').s('2d.visible', true)
                }
            }
            if (e.type === "beforeRemove") {
                if (e.fileName === "视频") {
                    this.getNode('videoBig') && this.getNode('videoBig').s('2d.visible', false)
                }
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

        const { kind, data, type } = e;
        const { view } = this;
        const displayName = data ? data.getDisplayName() : undefined,
            parent = data ? data.getParent() : undefined,
            tag = data ? data.getTag() : undefined,
            parentTag = parent ? parent.getTag() : undefined;
        if (kind === 'clickData') {

            if (parentTag === "videoButtons") {
                if (data.s('state') === "选中")
                    return;

                parent.eachChild((d: ht.Node) => {
                    d.s('state', d === data ? '选中' : '默认')
                })
                this.getNode('videoSmall').a({
                    'videoURL': data.a('videoURL'),
                    'name': data.a('name')
                })
                 this.getNode('videoBig').a({
                    'videoURL': data.a('videoURL'),
                    'name': data.a('name')
                })
                return
            }

            if (tag === "videoSmall") {
                player.play(view, '视频')
               
            }
        }
       
    }




    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);
        // player.resetDisplay();
        setTimeout(() => {
            player.play(view, '边框动画');
            player.play(view, '元素出现', null, '元素出现');
            player.play(view, '环境参数出现', null, '环境参数出现')
            player.addEvent('环境参数出现', () => {
                this.getNode('videoSmall').s('2d.visible', true)
            })
            player.play(view, '按钮出现')
            player.addEvent('元素出现', () => {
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
        this.getNode('videoPane').a('ht.close', (e: HTInteractiveEvent, data: ht.Node, g2d: ht.graph.GraphView) => {
            player.playBackward(view, '视频')
        })

        this.getTime()


    }

    getTime() {
        this._getTime = setInterval(() => {
            this.getNode('videoBig').a('time', formatDate(new Date(), 'YYYY年MM月DD HH:mm:ss'))
            this.getNode('videoSmall').a('time', formatDate(new Date(), 'YYYY年MM月DD HH:mm:ss'))
        }, 1e3)
    }

    getNode(tag: string) {
        return this.dm.getDataByTag(tag) as ht.Node
    }


    onTearDown() {
        player.removeAll(this.view)
        this._getTime && clearInterval(this._getTime)
        super.onTearDown();
    }
}