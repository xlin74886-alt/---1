import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
import player from '../../../util/player';
import { startAnim } from '../../../util/util';
import Easing from '../../../util/Easing';

export default class SeaBoosterStationfloor33D extends View {
    initCamera = {
        eye: [-1631.00349, 209.04059, 2575.0988],
        center: [-1513.83537, 108.67111, 2664.02339]
    }
    g3d: ht.graph3d.Graph3dView;
    constructor(g3d: ht.graph3d.Graph3dView) {
        super(g3d);
        this.g3d = g3d
        this.url = 'scenes/tenant/demo_WindEnergy/海上风机/升压站3层.json';
        this.key = 'seaBoosterStationfloor33D';

    }
    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);
        const { kind, data, type } = e;
        const view = this.view as ht.graph3d.Graph3dView;
        const dm = this.dm;
        const tag = data ? data.getTag() : undefined
        const displayName = data ? data.getDisplayName() : undefined;
        const parent = data ? data.getParent() : undefined;
        if (kind === 'clickData') {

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
        if (e.property === 'eye') {

        }
    }
    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph3d.Graph3dView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);
        view.setFogDisabled(true)
        this.restCamera()

    }

    restCamera() {
        this.g3d.moveCamera(this.initCamera.eye, this.initCamera.center, {
            duration: 2000,
            finishFunc: () => {

            }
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