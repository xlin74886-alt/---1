import Event from '../util/NotifierManager';
import { INDEX, EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../util/constant';
import Earth2dView from "./2d/earth";
import Earth3dView from "./3d/earth";
import Province2dView from "./2d/province";
import Province3dView from "./3d/province";


import SeaFans3D from './3d/sea/seaFans';
import SeaProduction2D from './2d/sea/Production';
import SeaConstruction2D from './2d/sea/Construction';
import SeaSafe2D from './2d/sea/Safe';
import SeaBoosterStation2D from './2d/sea/BoosterStation';
import SeaBoosterStationGIS3D from './3d/sea/BoosterStationGIS';
import SeaBoosterStationfloor23D from './3d/sea/BoosterStationFloor2';
import SeaBoosterStationfloor33D from './3d/sea/BoosterStationFloor3';
import SeaFanProduction2D from './2d/sea/FanProduction';
import SeaFanMonitor2D from './2d/sea/FanMonitor';
import SeaFanFire2D from './2d/sea/FanFire';
import SeaFan3D from './3d/sea/Fan';
import LoadSea from "./LoadSea"
import FanParts3D from './3d/sea/FanParts';




export default class Main {
    g2d: ht.graph.GraphView;
    g3d: ht.graph3d.Graph3dView;
    event: any;

    constructor() {
        const g2d = this.g2d = new ht.graph.GraphView();
        const g3d = this.g3d = new ht.graph3d.Graph3dView();
        const mapInteractor = new ht.graph3d.MapInteractor(g3d);
        g3d.setInteractors([mapInteractor]);
        this.initView();

        this.event = Event;

        new Earth2dView(g2d);
        new Earth3dView(g3d);
        new Province2dView(g2d);
        new Province3dView(g3d);

        new LoadSea(g2d)

        new SeaFans3D(g3d);
        new SeaProduction2D(g2d);
        new SeaConstruction2D(g2d);
        new SeaSafe2D(g2d);

        new SeaBoosterStation2D(g2d);
        new SeaBoosterStationGIS3D(g3d);
        new SeaBoosterStationfloor23D(g3d)
        new SeaBoosterStationfloor33D(g3d)

        new SeaFanProduction2D(g2d);
        new SeaFanMonitor2D(g2d);
        new SeaFanFire2D(g2d);
        new SeaFan3D(this);
        new FanParts3D(g3d);


        // this.switch2d('seaProduction2D')
        // this.switch3d('seaFans3D')

        // this.switch2d('seaBoosterStation2D')
        // this.switch3d('seaBoosterStationGIS3d')

        // this.switch2d('seaFanProduction2D')
        // this.switch3d('seaFan3D')

        this.switch2d('loadSea')
        // this.switch3d('seaFans3D')
    }
    initView() {
        const g2d = this.g2d;
        const g3d = this.g3d;

        // 选中边框为0
        g2d.getSelectWidth = () => 0;
        // 禁止缩放
        g2d.setZoomable(false);
        // 禁止平移
        g2d.setPannable(false);
        // 禁止框选
        g2d.setRectSelectable(false);
        // 隐藏滚动条
        g2d.setScrollBarVisible(false);
        // 禁止图元移动
        g2d.setMovableFunc(() => false);

        const handler = (event: any) => {
            if (g2d.getDataAt(event)) {
                event.stopPropagation();
            }
        };
        g2d.getView().addEventListener('mousedown', handler);
        g2d.getView().addEventListener('touchstart', handler);
        g2d.getView().addEventListener('wheel', handler);

        g3d.getBrightness = function (data) { return data.s("brightness") }

        g2d.addToDOM(g3d.getView());

        g3d.addToDOM();
    }
    switch(key = INDEX) {
        this.switch2d(key);
        this.switch3d(key);
    }
    switch2d(key = INDEX) {
        Event.fire(EVENT_SWITCH_2D_VIEW, key);
    }
    switch3d(key = INDEX) {
        Event.fire(EVENT_SWITCH_3D_VIEW, key);
    }
}