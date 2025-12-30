import View from "./View";
import Main from "./Main";
import { EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from "../util/constant";
import event from "../util/NotifierManager";
import Anim from "../util/Anim";
import player from '../util/player';
import { images, models, urls, compTypes } from '../util/assetsSea';
import { deserialize } from '../util/util';


// 加载页面
export default class LoadSea extends View {
    main: Main;
    anim: Anim;
    view: ht.graph.GraphView;

    constructor(g2d: ht.graph.GraphView) {
        super(g2d);
        this.url = 'displays/tenant/demo_WindEnergy/设计/加载页.json';
        this.key = 'loadSea';

    }
    handleSwitch(key: string, ) {
        super.handleSwitch(key);
    }

    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView, list: ht.List) {
        player.playSymbol(view, null, null);
        ht.Default.callLater(function () {
            this.preLoad(this.onLoaded)
        }, this, null, 500)
    }

    handleInteractive(e: HTInteractiveEvent) {
        const { data, kind, type } = e;
    }

    /**
     * 加载完成
     */
    onLoaded() {
        ht.Default.callLater(() => {
            event.fire(EVENT_SWITCH_2D_VIEW, 'seaProduction2D')
        }, null, null, 500)
        // event.fire(EVENT_SWITCH_3D_VIEW, 'seaFans3D')

    }

    handlePropertyChange(e: HTPropertyChangeEvent) {
        const { data, property, oldValue, newValue } = e;
        const { dm, view } = this;
        if (property === 'loadValue') {
            let percent = Number(Number(newValue * 100).toFixed(0));
            dm.getDataByTag('load').a('progress', ((percent >= 100) ? 100 : percent) + '%');
            dm.getDataByTag('load').a('percent', newValue);
        }

    }

    preLoad(callback?: Function) {
        const { view } = this;

        let all = images.length + models.length + compTypes.length + urls.length;
        let n = 0;
        let modelsNum = 0
        ht.Default.handleImageLoaded = () => {
            n++;
            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }

        };

        ht.Default.handleModelLoaded = (name: string) => {
            n++;
            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }
            modelsNum++;
            if (modelsNum === models.length) {
                event.fire(EVENT_SWITCH_3D_VIEW, 'seaFans3D')
            }
        };

        ht.Default.handleUnfoundImage = (name: string, url: string) => {
            n++;

            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }
        };

        ht.Default.handleUnfoundModel = (name: string, model: string, json: string) => {
            n++;

            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }
            modelsNum++;
            if (modelsNum === models.length) {
                event.fire(EVENT_SWITCH_3D_VIEW, 'seaFans3D')
            }
        }

        models.forEach(e => {
            ht.Default.setShape3dModel(e, e);
        });

        images.forEach(e => {
            ht.Default.setImage(e);
        });

        compTypes.forEach(e => {
            ht.Default.setCompType(e, e);
            n++;
            view.firePropertyChange('loadValue', null, n / all);
            if (n === all) {
                callback && callback();
            }
        });

        urls.forEach(e => {
            deserialize({ view: new ht.graph.GraphView } as any, e, () => {
                n++;
                view.firePropertyChange('loadValue', null, n / all);
                if (n === all) {
                    callback && callback();
                }
            });
        });

    }


    onSetup() {
        super.onSetup();
    }
    onTearDown() {
        super.onTearDown();
    }


}