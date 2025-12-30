import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
// import player from '../../../util/player';
import { startAnim, random } from '../../../util/util';
import Easing from '../../../util/Easing';


export default class SeaBoosterStationGIS3d extends View {
    initCamera = {
        eye: [646.032932280249, 715.0605875544773, 353.6054516713256],
        center: [118.59914265017115, 130.01510316760047, 27.358665411826447]
    }
    g3d: ht.graph3d.Graph3dView;
    isInit = true;
    patrols = ['巡检机器人变换', '机器人巡检（4号）', '机器人巡检（5号）', '机器人巡检（GIS）'];

    _playAnim: AnimInstance;
    keepEyeNode: ht.Node;
    player: ht.animationplayer
    constructor(g3d: ht.graph3d.Graph3dView) {
        super(g3d);
        this.g3d = g3d
        this.url = 'scenes/tenant/demo_WindEnergy/海上风机/海岸GIS室内.json';
        this.key = 'seaBoosterStationGIS3d';

        event.add('moveCameraGIS3d', (key: any) => {
            g3d.moveCamera(key.eye, key.center, true)
        })
        const player = this.player = new ht.animationplayer()
        const notifier = player.getNotifier();


        notifier.add((e: any) => {
            if (this.key !== 'seaBoosterStationGIS3d')
                return
            if (e.type === 'end') {
                if (e.fileName === '巡检机器人变换') {
                    player.play(g3d, '机器人巡检（3号）')
                    player.playBackward(g3d, '结果切换（3号）')
                    return
                }
                if (e.fileName === '机器人巡检（3号）') {
                    if (!this.getNode('patrolSpecialEffects'))
                        return
                    this.getNode('patrolSpecialEffects').getChildAt(0).a('isRunning', false)
                    player.play(g3d, '结果切换（3号）')
                    player.playBackward(g3d, '巡检机器人变换')
                    return
                }

                if (this.patrols.indexOf(e.fileName) > 0) {
                    if (!this.getNode('patrolSpecialEffects'))
                        return
                    let i = this.patrols.indexOf(e.fileName);
                    this.getNode('patrolSpecialEffects').getChildAt(i).a('isRunning', false);
                    player.play(g3d, '结果切换' + e.fileName.substring(5))
                    return
                }
                if (e.fileName.substring(0, 4) === "结果切换" && this.patrols.indexOf('机器人巡检' + e.fileName.substring(4)) > 0) {
                    setTimeout(() => {
                        player.playBackward(g3d, e.fileName)
                    }, random(3e3, 6e3))

                    return
                }

                if (e.fileName === "变化01") {
                    this.patrols.forEach((d: string, i: number) => {
                        setTimeout(() => {
                            if (i > 0) {
                                this.player.playBackward(g3d, '结果切换' + d.substring(5))
                            }
                            else {
                                this.player.play(g3d, d)
                            }
                        }, random(3e3, 6e3))
                    })
                    this.playAnim()
                    return
                }
                if (e.fileName === "漫游03") {
                    this.restCamera()
                    return
                }


            }
            if (e.type === "backwardEnd") {
                if (e.fileName === "巡检机器人变换") {
                    setTimeout(() => {
                        player.play(g3d, '巡检机器人变换')
                    }, random(3e3, 6e3))
                    return
                }
                if (e.fileName === "结果切换（3号）") {
                    this.getNode('patrolSpecialEffects').getChildAt(0).a('isRunning', true)
                    return
                }
                if (e.fileName.substring(0, 4) === "结果切换" && this.patrols.indexOf('机器人巡检' + e.fileName.substring(4)) > 0) {
                    let i = this.patrols.indexOf('机器人巡检' + e.fileName.substring(4))
                    this.getNode('patrolSpecialEffects').getChildAt(i).a('isRunning', true)
                    player.play(g3d, '机器人巡检' + e.fileName.substring(4))
                    return
                }

            }


        });

        event.add('leaveStation', () => {
            this.isInit = true
        })

        event.add('quitInspection', (key: any) => {
            this.keepEyeNode = null;
            if (key === this.key) {
                this.restCamera();
                this.g3d.setNear(10)
            }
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
        const parentDisplayName = parent ? parent.getDisplayName() : undefined;
        // if (kind === 'clickData') {
        //     console.log(data)
        // }
        if (kind === 'onDown') {
            if (parentDisplayName && parentDisplayName.indexOf('机器人巡检') > -1) {
                event.fire('quitInspectionGray', false)
                this.g3d.flyTo(parent.getChildAt(0), {
                    distance: 35,
                    direction: [-0.0242269371580115, 0.3418989137851196, 0.9394243919914456]
                })
                this.g3d.setNear(1)
                this.keepEyeNode = (parent.getChildAt(0) as ht.Node);
            }
        }
        if (kind === 'onDoubleClick') {

        }
        if (kind === "doubleClickBackground") {
            this.restCamera()
        }
    }

    handlePropertyChange(e: HTPropertyChangeEvent) {
        super.handlePropertyChange(e)
        const { dm, view } = this
        if (e.property === 'eye' && !this.keepEyeNode) {
            this.getNode('floor') && this.getNode('floor').s('shape3d.top.uv.rotation', this.getNode('floor').s('shape3d.top.uv.rotation') + 0.01)
        }
    }

    handleDataPropertyChangeListener(e: HTPropertyChangeEvent) {
        super.handleDataPropertyChangeListener(e)
        const { property, data } = e;
        const tag = data ? data.getTag() : undefined
        const displayName = data ? data.getDisplayName() : undefined;
        const parent: ht.Node = data ? data.getParent() : undefined;
        const parentDisplayName = parent ? parent.getDisplayName() : undefined;
        if (property === "position") {
            if (parentDisplayName && parentDisplayName.indexOf('机器人巡检') > -1) {
                if (this.keepEyeNode) {
                    this.g3d.flyTo(this.keepEyeNode, {
                        distance: 35,
                        direction: [-0.0242269371580115, 0.3418989137851196, 0.9394243919914456]
                    })
                }
            }

        }

    }
    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph3d.Graph3dView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);
        // view.setSkyBox(dm.getDataByTag('sky'));
        // view.setFogDisabled(true);


        if (!this.isInit)
            this.player.setCurrentFrame(view, '变化01', null, 200)

        // console.log(this.isInit)
        this.restCamera(() => {
            if (this.isInit) {
                this.isInit = false;
                setTimeout(() => {
                    this.player.play(view, '变化01')
                }, 1e3)

            }
            else {
                this.patrols.forEach((d: string, i: number) => {
                    setTimeout(() => {
                        if (i > 0) {
                            this.player.playBackward(view, '结果切换' + d.substring(5))
                        }
                        else {
                            this.player.play(view, d)
                        }
                    }, random(3e3, 6e3))
                })
                this.playAnim()
            }

        })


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

    playAnim() {
        const { view } = this,
            patrolSpecialEffects = this.getNode('patrolSpecialEffects');
        let config = {
            duration: 2e3,
            easing: Easing.easeNone,
            action: (v: number, t: number) => {
                if (patrolSpecialEffects)
                    patrolSpecialEffects.eachChild((d: ht.Node) => {
                        if (d.a('isRunning'))
                            this.player.setCurrentFrame(view, '巡检特效', d, 180 * v)
                    })

            },
            finishFunc: () => {
                this._playAnim = startAnim(config)
            }
        }

        this._playAnim = startAnim(config)
    }

    onTearDown() {
        this.player.removeAll(this.view)
        this._playAnim && this._playAnim.pause();
        this.keepEyeNode = null;
        super.onTearDown();
    }
}