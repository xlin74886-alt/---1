import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
// import player from '../../../util/player';
import { startAnim, random } from '../../../util/util';
import Easing from '../../../util/Easing';


export default class SeaBoosterStationfloor23D extends View {
    initCamera = {
        eye: [-1613.6618018902686, 193.21989090869505, 2707.339000379697],
        center: [-1526.45258, 84.1043, 2648.77001]
    }
    g3d: ht.graph3d.Graph3dView;
    patrols = ['巡检机器人（1号）', '巡检机器人（2号）'];
    // patrols = ['巡检机器人（1号）'];
    _playAnim: AnimInstance;
    keepEyeNode: ht.Node;
    player: ht.animationplayer
    constructor(g3d: ht.graph3d.Graph3dView) {
        super(g3d);
        this.g3d = g3d
        this.url = 'scenes/tenant/demo_WindEnergy/海上风机/升压站2层.json';
        this.key = 'SeaBoosterStationfloor23D';
        const player = this.player = new ht.animationplayer()

        const notifier = player.getNotifier();

        notifier.add((e: any) => {
            if (e.type === 'end') {
                if (this.patrols.indexOf(e.fileName) >= 0) {
                    let i = this.patrols.indexOf(e.fileName);
                    this.getNode('patrolSpecialEffects').getChildAt(i).a('isRunning', false);
                    player.play(g3d, '结果切换' + e.fileName.substring(5))
                    return
                }
                if (e.fileName.substring(0, 4) === "结果切换" && this.patrols.indexOf('巡检机器人' + e.fileName.substring(4)) >= 0) {
                    setTimeout(() => {
                        player.playBackward(g3d, e.fileName)
                    }, random(3e3, 6e3))
                }
            }
            if (e.type === "backwardEnd") {
                if (e.fileName.substring(0, 4) === "结果切换" && this.patrols.indexOf('巡检机器人' + e.fileName.substring(4)) >= 0) {
                    let i = this.patrols.indexOf('巡检机器人' + e.fileName.substring(4))
                    this.getNode('patrolSpecialEffects').getChildAt(i).a('isRunning', true)
                    player.play(g3d, '巡检机器人' + e.fileName.substring(4))
                    return
                }
            }
        });


        event.add('moveCameraFloor23D', (key: any) => {
            g3d.moveCamera(key.eye, key.center, true)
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
        if (kind === 'onDown') {
            if (parentDisplayName && parentDisplayName.indexOf('巡检机器人') > -1) {
                event.fire('quitInspectionGray', false)
                this.g3d.flyTo(parent.getChildAt(0), {
                    distance: 4,
                    direction: [0.024374353508225803, 0.4521808787909611, 0.8915931492260865]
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

    handleDataPropertyChangeListener(e: HTPropertyChangeEvent) {
        super.handleDataPropertyChangeListener(e)
        const { property, data } = e;
        const tag = data ? data.getTag() : undefined
        const displayName = data ? data.getDisplayName() : undefined;
        const parent: ht.Node = data ? data.getParent() : undefined;
        const parentDisplayName = parent ? parent.getDisplayName() : undefined;
        if (property === "position") {
            if (parentDisplayName && parentDisplayName.indexOf('巡检机器人') > -1) {
                if (this.keepEyeNode) {
                    this.g3d.flyTo(this.keepEyeNode, {
                        distance: 4,
                        direction: [0.024374353508225803, 0.4521808787909611, 0.8915931492260865]
                    })
                }
            }

        }

    }

    handlePropertyChange(e: HTPropertyChangeEvent) {
        super.handlePropertyChange(e)

        const { dm, view } = this
        if (e.property === 'eye') {

        }
    }
    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph3d.Graph3dView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);
        view.setFogDisabled(true)
        this.restCamera(() => {
            this.patrols.forEach((d: string, i: number) => {
                setTimeout(() => {
                    this.player.playBackward(view, '结果切换' + d.substring(5))
                }, random(3e3, 6e3))
            })
            this.playAnim()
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

    playAnim() {
        const { view } = this,
            patrolSpecialEffects = this.getNode('patrolSpecialEffects');
        let config = {
            duration: 2e3,
            easing: Easing.easeNone,
            action: (v: number, t: number) => {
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

    getNode(tag: string) {
        return this.dm.getDataByTag(tag) as ht.Node
    }


    onTearDown() {
         this.dm.setBackground('#000')
        this.player.removeAll(this.view)
        this.keepEyeNode = null;
        super.onTearDown();
    }
}