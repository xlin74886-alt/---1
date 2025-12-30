import Event from "../util/NotifierManager";
import { deserialize, is2DView, is3DView } from '../util/util';
import { EVENT_SWITCH_2D_VIEW, EVENT_SWITCH_3D_VIEW } from "../util/constant";

export default class View {
    url: string;
    key: string;
    active: boolean;
    view: ht.graph.GraphView | ht.graph3d.Graph3dView;
    dm: ht.DataModel;

    constructor(view: ht.graph.GraphView | ht.graph3d.Graph3dView) {
        this.url = '';
        this.key = '';
        this.active = false;
        this.view = view;
        this.dm = view.dm();

        if (is2DView(view)) {
            Event.add(EVENT_SWITCH_2D_VIEW, (key: string) => {
                this.handleSwitch(key);
            });
        }
        if (is3DView(view)) {
            Event.add(EVENT_SWITCH_3D_VIEW, (key: string) => {
                this.handleSwitch(key);
            });
        }


    }
    handleSwitch(key: string) {
        if (key === this.key) {
            if (!this.active) {
                this.active = true;
                this.onSetup();
            }
            this.dm.clear();
            deserialize(this, this.url, this.onPostDeserialize.bind(this), false, true);
        }
        // 目前是这个场景，执行 tearDown
        else if (this.active) {
            this.onTearDown();
            this.active = false;
        }
    }
    /**
     * 加载这个场景前调用
     */
    onSetup() {

        this.view.mi(this.interactiveBefore, this);
        this.view.mp(this.handlePropertyChange, this);

        this.dm.md(this.handleDataPropertyChangeListener, this);
    }

    /**
     * 交互前处理
     * @param e 
     */
    interactiveBefore(e: HTInteractiveEvent) {
        if (e.event && !ht.Default.isLeftButton(e.event))
            return
        this.handleInteractive(e)
    }

    /**
     * 离开这个场景时会调用
     */
    onTearDown() {
        this.view.umi(this.interactiveBefore, this);
        this.view.ump(this.handlePropertyChange, this);

        this.dm.umd(this.handleDataPropertyChangeListener, this);
    }
    /**
     * 加载完场景处理
     */
    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView | ht.graph3d.Graph3dView, list: ht.List) {

    }
    /**
     * 有需要交互重写此方法
     */
    handleInteractive(e: HTInteractiveEvent) {
        if (e.type === "data")
            if (e.kind === "onEnter") {
                this.view.getView().style.cursor = "pointer";
            }
            else if (e.kind === "onLeave") {
                this.view.getView().style.cursor = "default";

            }
    }
    /**
     * 监听视图组件属性变化
     */
    handlePropertyChange(e: HTPropertyChangeEvent) { }

    handleDataPropertyChangeListener(e: HTPropertyChangeEvent) {

    }
}

