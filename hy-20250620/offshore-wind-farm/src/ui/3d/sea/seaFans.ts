import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
import player from '../../../util/player';
import { startAnim, random } from '../../../util/util';
import Easing from '../../../util/Easing';
import config, { setConfig } from '../../../config/config';



export default class SeaFans3D extends View {
    initCamera = {
        // 根据实时获取的视角更新默认相机位置
        eye: [-635.26, 336.30, 4708.94],
        center: [-1071.33, 119.98, 4029.53]
    }
    g3d: ht.graph3d.Graph3dView;
    waterShader: any;
    prevFanNo: ht.Node | ht.Data;
    submarineCablePaneShow = false;
    collectorCircuitShow = false;
    currtShip: ht.Node;
    isMoveCamera = true;
    isDoubleData = false;
    isInit = true;
    showPane = true;
    _waterAniGoOn: number;
    stateDay = 'day';
    /** 用于记录“获取视角”按钮 HTMLElement */
    private _cameraBtn: HTMLButtonElement | null = null;
    constructor(g3d: ht.graph3d.Graph3dView) {
        super(g3d);
        this.g3d = g3d
        this.url = 'scenes/tenant/demo_WindEnergy/海上风机/海上风机.json';

        this.key = 'seaFans3D';

        event.add('setOvercastDay', this.setOvercastDay, this);
        event.add('setSunnyDay', this.setSunnyDay, this);
        event.add('setNightDay', this.setNightDay, this);
        event.add('setDay', this.setDay, this);



        const notifier = player.getNotifier();


        notifier.add((e: any) => {
            if (e.type === "play") {
                if (e.fileName === '漫游') {
                    this.showPane = false
                }
            }
            else if (e.type === "end") {
                if (e.fileName === '漫游') {
                    this.showPane = true
                    this.restCamera()
                }
            }
            else if (e.type === "backwardEnd") {
                if (e.fileName === "作业船运动") {
                    setTimeout(() => {
                        player.playBackward(g3d, '作业船运动')
                    }, 1e3)
                }
            }


        });

        event.add('doSeaFans3DAinm', (key: any) => {
            if (key.type === "beign") {
                this.isMoveCamera = true;
                player.play(g3d, key.animName, null, key.animName)
                player.addEvent(key.animName, () => {
                    this.isMoveCamera = false
                    this.restCamera()
                })


            }
            else if (key.type === "pause") {
                if (key.isAnim) {
                    player.resume(key.animName)
                }
                else {
                    player.pause(key.animName)
                }
            }
            else if (key.type === "stop") {
                // console.log(12345)
                this.isMoveCamera = false
                player.pause(key.animName);
                player.remove(key.animName)
                this.showPane = true
                this.restCamera()
            }
            else if (key.type === "reset") {
                this.restCamera()
            }

        })

        event.add('changeWater', (key: any) => {
            this.waterShader.changeWater()
        })

        // 创建“获取视角”按钮
        this.createCameraInfoButton();

    }

    /**
     * 创建一个 HTML 按钮，点击后弹出并打印当前视角（eye 与 center）
     */
    private createCameraInfoButton() {
        if (this._cameraBtn) return; // 已创建

        const btn = document.createElement('button');
        btn.innerText = '获取视角';
        Object.assign(btn.style, {
            position: 'absolute',
            right: '20px',
            top: '20px',
            zIndex: '1000',
            cursor: 'pointer',
            padding: '6px 12px',
            background: '#0b5cff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px'
        } as CSSStyleDeclaration);

        btn.addEventListener('click', () => {
            const eye = this.g3d.getEye();
            const center = this.g3d.getCenter();
            console.log('当前视角 eye:', eye, 'center:', center);
            alert(`eye: [${eye.map(n => n.toFixed(2)).join(', ')}]\ncenter: [${center.map(n => n.toFixed(2)).join(', ')}]`);
        });

        // 把按钮加到 3D 画布的父容器；若没有则加到 body
        const parent = this.g3d.getView().parentElement || document.body;
        parent.appendChild(btn);
        this._cameraBtn = btn;
    }

    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph3d.Graph3dView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);

        if (ht.Default.setShader) {
            this.waterShader = new WaterShader(view);
            this.waterShader.create();
            dm.setBackground('gray')

        }



        player.play(view, '风机')

        this.isInit = true
        this.restCamera(() => {
            player.play(view, '渔船航线')
            player.play(view, '作业船运动')
            this.isInit = false
        })

        view.setVisibleFunc((data: ht.Node) => {

            if (data.getParent() && data.getParent().getDisplayName().indexOf('风机') > -1 && data.s('shape3d.image') === "symbols/tenant/demo_WindEnergy/2D/弹窗/风机编号写实.json") {
                return this.showPane
            }
            return data.s('3d.visible')

        })
    }

    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);
        const { kind, data, type } = e;
        const view = this.view as ht.graph3d.Graph3dView;
        const dm = this.dm;
        const tag = data ? data.getTag() : undefined
        const displayName = data ? data.getDisplayName() : undefined;
        const parent = data ? data.getParent() : undefined;



        if (kind === "onClick") {
            if (parent && parent.getTag() === "海缆") {

                // if (this.prevFanNo) {
                //     player.playBackward(view, '面板出现1', null, '面板出现1')
                //     player.addEvent('面板出现1', () => {
                //         this.prevFanNo.s('3d.visible', true)
                //         this.prevFanNo = null;
                //     })
                // }

                if (displayName === "海缆") {
                    event.fire('showPane', {
                        'key': 'collectorCircuit',
                        'temp': (20 + random(-2, 2)).toFixed(2)
                    })
                    // if (this.submarineCablePaneShow) {
                    //     this.submarineCablePaneShow = false
                    //     player.playBackward(view, '海缆面板')
                    // }
                    // if (!this.collectorCircuitShow)
                    //     player.play(view, '集电线路')


                    // this.getNode('collectorCircuit').a('temp', (20 + random(-2, 2)).toFixed(2))
                    // view.invalidateCachedTexture(this.getNode('collectorCircuit'))
                    // this.getNode('collectorCircuit').p3(view.getHitPosition(e.event)[0], 90, view.getHitPosition(e.event)[2]);
                    // view.flyTo(this.getNode('collectorCircuit'), {
                    //     animation: true,
                    //     distance: 500
                    // })
                    // this.collectorCircuitShow = true
                }
                else {
                    event.fire('showPane', {
                        'key': 'submarineCablePane',
                        'ht.shadowColor': data.s('body.color') ? data.s('body.color') : '#fff',
                        'name': 'Hightopo ' + data.getDisplayName()
                    })
                    // if (this.collectorCircuitShow) {
                    //     this.collectorCircuitShow = false
                    //     player.playBackward(view, '集电线路')
                    // }
                    // if (!this.submarineCablePaneShow)
                    //     player.play(view, '海缆面板')
                    // // this.getNode('submarineCablePane').p3(data.a('p3'));
                    // this.getNode('submarineCablePane').p3(view.getHitPosition(e.event)[0], 90, view.getHitPosition(e.event)[2]);
                    // this.getNode('submarineCablePane').a({
                    //     'ht.shadowColor': data.s('body.color') ? data.s('body.color') : '#fff',
                    //     'name': 'Hightopo ' + data.getDisplayName()
                    // })
                    // view.invalidateCachedTexture(this.getNode('submarineCablePane'))

                    // view.flyTo(this.getNode('submarineCablePane'), {
                    //     animation: true,
                    //     distance: 300
                    // })
                    // this.submarineCablePaneShow = true
                }



            }
            if (parent && parent.getParent() && parent.getParent().getTag() === 'fans') {
                if (this.prevFanNo) {
                    this.prevFanNo.s('3d.visible', true)
                }
                if (this.submarineCablePaneShow) {
                    this.submarineCablePaneShow = false
                    player.playBackward(view, '海缆面板')
                }
                if (this.collectorCircuitShow) {
                    this.collectorCircuitShow = false
                    player.playBackward(view, '集电线路')
                }
                const fanStatePane = dm.getDataByTag('fanStatePane');
                fanStatePane.p3(parent.p3())
                this.prevFanNo = parent.getChildAt(2)
                this.prevFanNo.s('3d.visible', false)
                let value1;
                switch (parent.getDisplayName().replace('风机', '')) {
                    case '待机':
                        value1 = random(-200, 1000).toFixed(1)
                        break;
                    case '':
                        value1 = random(1000, 1200).toFixed(1)
                        break;
                    default:
                        value1 = 0
                }
                fanStatePane.a({
                    'state': parent.getDisplayName().replace('风机', '') ? parent.getDisplayName().replace('风机', '') : '并网',
                    'state.shadowColor': this.prevFanNo.s('body.color') || '#fff',
                    'fanNo': this.prevFanNo.a('text'),
                    'value1': value1,
                    'value2': random(10000, 30000).toFixed(1),
                    'value3': random(1, 5).toFixed(1)
                })
                view.invalidateCachedTexture(fanStatePane)
                player.play(view, '面板出现1', null, '面板出现1')
                view.flyTo(parent, {
                    animation: true,
                    distance: 300
                })
                return
            }
        }
        if (kind === 'onDoubleClick') {
            this.isDoubleData = true
            setTimeout(() => {
                this.isDoubleData = false
            }, 500)
            if (tag === '集控中心Icon') {
                view.moveCamera([-2116.02679, 97.90292, 1587.73532], [-2082.31789, 34.36628, 1470.0662], true)
                return
            }
            if (tag === "升压站Icon") {
                view.moveCamera([-1603.2482514788912, 78.0714518242061, 2620.629482856476], [-1547.253809879755, 34.36627949017392, 2658.7896287974286], true)
                return
            }
            if (parent && parent.getTag() === "升压站") {
                event.fire(EVENT_SWITCH_2D_VIEW, 'seaBoosterStation2D')
                event.fire(EVENT_SWITCH_3D_VIEW, 'SeaBoosterStationfloor23D')
                event.fire('currtSea3d', 'SeaBoosterStationfloor23D')
                return
            }
            if (tag === "GIS室") {
                event.fire(EVENT_SWITCH_2D_VIEW, 'seaBoosterStation2D')
                event.fire(EVENT_SWITCH_3D_VIEW, 'seaBoosterStationGIS3d')
                event.fire('currtSea3d', 'seaBoosterStationGIS3d')
                return
            }
            if (parent && parent.getParent() && parent.getParent().getTag() === 'fans') {
                config.fanName = parent.getChildAt(2).a('text')
                config.stateName = parent.getDisplayName().replace('风机', '') ? parent.getDisplayName().replace('风机', '') : '并网';
                config.fanColor = parent.getChildAt(2).s('body.color') || null;
                config.from = '海上'
                event.fire(EVENT_SWITCH_3D_VIEW, 'seaFan3D')
                event.fire(EVENT_SWITCH_2D_VIEW, 'seaFanProduction2D')
                return
            }

        }
        if (kind === "doubleClickBackground") {
            if (this.isDoubleData)
                return

            if (this.prevFanNo) {
                player.playBackward(view, '面板出现1', null, '面板出现1')
                player.addEvent('面板出现1', () => {
                    this.prevFanNo.s('3d.visible', true)
                    this.prevFanNo = null;
                })
            }
            // if (this.submarineCablePaneShow) {
            //     this.submarineCablePaneShow = false
            //     player.playBackward(view, '海缆面板')
            // }
            // if (this.collectorCircuitShow) {
            //     this.collectorCircuitShow = false
            //     player.playBackward(view, '集电线路')
            // }

            this.restCamera()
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

    setOvercastDay() {
        if (this.stateDay === 'night') {
            player.remove('顶灯闪烁')
            player.setCurrentFrame(this.view, '顶灯出现', null, 0)
        }
        this.stateDay = 'day'
        this.waterShader.overcastDay();
    }

    setSunnyDay() {
        if (this.stateDay === 'night') {
            player.remove('顶灯闪烁')
            player.setCurrentFrame(this.view, '顶灯出现', null, 0)
        }
        this.stateDay = 'day'
        this.waterShader.sunnyDay();
    }

    setNightDay() {
        player.play(this.view, '顶灯出现', null, '顶灯出现')
        player.addEvent('顶灯出现', () => {
            player.play(this.view, '顶灯闪烁')
        })
        this.stateDay = 'night'
        this.waterShader.night();
    }

    setDay() {
        if (this.stateDay === 'night') {
            player.remove('顶灯闪烁')
            player.setCurrentFrame(this.view, '顶灯出现', null, 0)
        }
        this.stateDay = 'day'
        this.waterShader.day();
    }

    handlePropertyChange(e: HTPropertyChangeEvent) {
        super.handlePropertyChange(e)
        // this.waterShader.waterSim.getWater()
        const { dm, view } = this,
            { newValue } = e;
        if (e.property === 'eye') {
            var eyeP = new ht.Math.Vector3(newValue),
                centerP = new ht.Math.Vector3(this.initCamera.center),
                distance = eyeP.distanceTo(centerP);

            if (distance >= 14160) {
                var curvePoint = centerP.add(eyeP.sub(centerP).setLength(14160)).toArray();
                e.newValue[0] = curvePoint[0];
                e.newValue[1] = curvePoint[1];
                e.newValue[2] = curvePoint[2];
            }
            // if (2444 <= distance && distance <= 14160 && !this.isInit) {
            // console.log(distance)
            if (300 < distance && distance < 2444 && !this.isInit) {
                // this.waterShader && this.waterShader.waterSim &&  this.waterShader.waterSim.getWater().setTiling(30 + 500 * (1 - (distance - 2444) / (14160 - 2444)))

                // console.log(600 - 570 * ((distance - 300) / (2444 - 300)))
                this.waterShader && this.waterShader.waterSim && this.waterShader.waterSim.getWater().setTiling(600 - 570 * ((distance - 300) / (2444 - 300)))
            }
        }
        if ((e.property === 'eye' || e.property === 'center')) {
            if (!this.waterShader || !this.waterShader.water || dm.getDatas().indexOf(this.waterShader.water) === -1)
                return
            this.waterShader._anim && this.waterShader.stopWaterAnim()
            this.waterShader.water.update()
            this._waterAniGoOn && clearTimeout(this._waterAniGoOn)
            this._waterAniGoOn = setTimeout(() => {
                this.waterShader.startWaterAnim()
            }, 30)
        }
    }

    handleDataPropertyChangeListener(e: HTPropertyChangeEvent) {
        super.handleDataPropertyChangeListener(e)
        const { property, data } = e;
        const tag = data ? data.getTag() : undefined
        const displayName = data ? data.getDisplayName() : undefined;
        const parent: ht.Node = data ? data.getParent() : undefined;
        if (property === "position") {
            if (parent && parent.getTag() === 'ships') {

                if (ht.Default.intersectsRect(this.getNode('electricFence').getRect(), data.getRect()) && !this.currtShip) {
                    player.play(this.g3d, '电子围栏闯入', null, '电子围栏闯入')
                    this.currtShip = data;

                }
                if (this.currtShip && !ht.Default.intersectsRect(this.getNode('electricFence').getRect(), this.currtShip.getRect())) {
                    this.currtShip = null
                    player.remove('电子围栏闯入')
                    player.setCurrentFrame(this.g3d, '电子围栏闯入', null, 0)

                }

                if (ht.Default.intersectsRect(this.getNode('electricFence').getRect(), data.getRect())) {
                    data.getChildAt(0).s('body.color', 'rgb(255,80,80)')
                }
                else {
                    data.getChildAt(0).s('body.color', null)
                }

            }
        }
    }

    restCamera(callBack?: Function) {
        this.g3d.moveCamera(this.initCamera.eye, this.initCamera.center, {
            duration: 2000,
            finishFunc: () => {
                callBack && callBack()
            }
        })
    }

    getNode(tag: string) {
        return this.dm.getDataByTag(tag) as ht.Node
    }


    onTearDown() {
        this.prevFanNo = null;
        this.submarineCablePaneShow = false
        player.removeAll(this.view)
        this.waterShader && this.waterShader.destroy()

        this.view.setVisibleFunc((data: ht.Node) => {
            return data.s('3d.visible')

        })
        super.onTearDown();

        // 清理按钮
        if (this._cameraBtn) {
            this._cameraBtn.remove();
            this._cameraBtn = null;
        }
    }
}