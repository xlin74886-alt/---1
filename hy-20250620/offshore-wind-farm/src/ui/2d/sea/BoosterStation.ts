import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { fadeMask, startAnim } from '../../../util/util';
import { INDEX, EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
import player from '../../../util/player';
import Anim from '../../../util/Anim';


export default class SeaBoosterStation2D extends View {
    currtSea3d: string;

    constructor(g2d: ht.graph.GraphView) {
        super(g2d);

        this.url = 'displays/tenant/demo_WindEnergy/设计/升压站/升压站.json';
        this.key = 'seaBoosterStation2D';

        const notifier = player.getNotifier();


        notifier.add((e: any) => {


        });

        event.add('currtSea3d', (key: string) => {
            this.currtSea3d = key;
            if (this.currtSea3d === 'seaBoosterStationGIS3d') {
                this.getNode('meun') && this.getNode('meun').a('isChooseIndex', 1)
            }
            else if (this.currtSea3d === 'SeaBoosterStationfloor23D') {
                this.getNode('meun') && this.getNode('meun').a('isChooseIndex', 0)
            }

        })

        event.add('quitInspectionGray', (key: boolean) => {
            this.getNode('quitInspection').s('2d.gray', key)
            this.getNode('quitInspection').s('2d.visible', !key)
        })


    }
    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);
        const { kind, data, type } = e;
        const { view } = this;
        const displayName = data ? data.getDisplayName() : undefined,
            parent = data ? data.getParent() : undefined,
            tag = data ? data.getTag() : undefined,
            parentTag = parent ? parent.getTag() : undefined;
        if (kind === 'clickData') {
            if (data.s('2d.gray'))
                return
            if (tag === "returnButton") {
                event.fire('leaveStation', true)
                event.fire(EVENT_SWITCH_3D_VIEW, 'seaFans3D')
                event.fire(EVENT_SWITCH_2D_VIEW, 'seaProduction2D')
                return
            }
            if (tag === "quitInspection") {
                event.fire('quitInspection', this.currtSea3d)
                data.s('2d.gray', true)
                this.getNode('quitInspection').s('2d.visible', false)
            }

        }
        if (kind === 'onEnter' && type === 'data') {

            return
        }
        if (kind === 'onLeave' && type === 'data') {

            return
        }
    }




    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);

        setTimeout(() => {
            player.play(view, '边框动画', null, '边框动画');
            player.addEvent('边框动画', () => {
                player.play(view, '元素出现');
                player.playSymbol(view, null, null);
            })
        }, 50)

        this.menuChange()

    }

    menuChange() {
        if (this.currtSea3d === 'seaBoosterStationGIS3d') {
            this.getNode('meun').a('isChooseIndex', 1)
        }
        else if (this.currtSea3d === 'SeaBoosterStationfloor23D') {
            this.getNode('meun').a('isChooseIndex', 0)
        }
        this.getNode('smallPanes').eachChild((d: ht.Node, i: number) => {
            d.a('ht.close', (event2: HTInteractiveEvent, data: ht.Node, view: ht.graph.GraphView) => {
                this.getNode('meun').a('itemChoooseIndex', null)
                player.playBackward(view, '展示面板', data)
            });

        })

        this.getNode('meun').a('ht.onClickCell', (event2: HTInteractiveEvent, cell: any, row: any, column: any, rowIndex: number, collndex: number, data: ht.Node, view: ht.graph.GraphView) => {

            var lp = view.lp(event2);
            var rectTitle = row.rectTitle;

            if (ht.Default.containsPoint(rectTitle, lp) && data.a('isChooseIndex') !== rowIndex) {
                if (data.a('isChooseIndex'))
                    data.a('ht.dataSource')[data.a('isChooseIndex')].height = null

                data.a('isChooseIndex', rectTitle.rowIndex)
                if (data.a('itemChoooseIndex') !== null) {
                    data.a('itemChoooseIndex', null)
                    player.setCurrentFrame(view, '展示面板', null, 0)
                }
                data.iv()
                event.fire('quitInspection', null)
                this.getNode('quitInspection').s('2d.gray', true)
                this.getNode('quitInspection').s('2d.visible', false)
                if ((row.title === '陆上220kv GIS室' || row.title === "3号主变室" || row.title === "4号主变室" || row.title === "5号主变室") && this.currtSea3d !== 'seaBoosterStationGIS3d') {
                    this.currtSea3d = 'seaBoosterStationGIS3d'
                    event.fire(EVENT_SWITCH_3D_VIEW, 'seaBoosterStationGIS3d');

                }
                if ((row.title === '海上220kv GIS室' || row.title === "1号主变室" || row.title === "2号主变室") && this.currtSea3d !== 'SeaBoosterStationfloor23D') {
                    this.currtSea3d = 'SeaBoosterStationfloor23D';
                    event.fire(EVENT_SWITCH_3D_VIEW, 'SeaBoosterStationfloor23D')
                }

                if (row.title === '陆上220kv GIS室') {
                    event.fire('moveCameraGIS3d', {
                        eye: [646.032932280249, 715.0605875544773, 353.6054516713256],
                        center: [118.59914265017115, 130.01510316760047, 27.358665411826447]
                    })
                }
                else if (row.title === "3号主变室") {
                    event.fire('moveCameraGIS3d', {
                        eye: [-446.2900709478058, 522.5227542812845, -268.18865259718734],
                        center: [-192.079194240227, 130.01510133597978, -186.3141844160184]
                    })
                }
                else if (row.title === "4号主变室") {
                    event.fire('moveCameraGIS3d', {
                        eye: [-379.96213783739285, 424.1067598460745, -14.662161698000453],
                        center: [-188.00711427891292, 130.01512128683518, 31.90312279138496]
                    })
                }
                else if (row.title === "5号主变室") {
                    event.fire('moveCameraGIS3d', {
                        eye: [-484.48140501400746, 369.9882115899578, 105.56740169934449],
                        center: [-233.43945906565827, 130.01512803837204, 175.5374610431971]
                    })
                }
                else if (row.title === "1号主变室") {
                    event.fire('moveCameraFloor23D', {
                        eye: [-1505.5393064645489, 149.5320094407707, 2603.6703239057456],
                        center: [-1520.832181628255, 84.10430014525842, 2646.4262296675865]
                    })
                }
                else if (row.title === "2号主变室") {
                    event.fire('moveCameraFloor23D', {
                        eye: [-1533.0878565146772, 153.60191422815177, 2700.5864547672672],
                        center: [-1526.2045278295443, 84.10430008761894, 2662.3055709356167]
                    })
                }



                return
            }

            row.items.forEach((d: any, i: number) => {
                if (i !== data.a('itemChoooseIndex') && ht.Default.containsPoint(d.rect, lp)) {

                    player.setCurrentFrame(view, '展示面板', null, 0)
                    player.play(view, '展示面板', this.getNode(d.tag))


                    this.getNode(d.tag).a('name', d.name)
                    data.a('itemChoooseIndex', i)

                    if (row.title === "3号主变室" || row.title === "4号主变室" || row.title === "5号主变室") {
                        event.fire('moveCameraGIS3d', {
                            eye: d.eye,
                            center: d.center
                        })
                    }

                }

            })
        })

    }



    getNode(tag: string) {
        return this.dm.getDataByTag(tag) as ht.Node
    }


    onTearDown() {
        player.removeAll(this.view)
        this.currtSea3d = null;
        super.onTearDown();
    }
}