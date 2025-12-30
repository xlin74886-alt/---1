import Main from '../Main';
import View from '../View';
import event from '../../util/NotifierManager';
import player from '../../util/player';
const DR = Math.PI / 180;
const PI2 = Math.PI * 2;

export default class Earth2dView extends View {
    _fanAni: AnimInstance;
    _loaded: boolean;
    constructor(g2d: ht.graph.GraphView) {
        super(g2d);
      
        this.url = 'displays/tenant/demo_WindEnergy/设计/地球.json';
        this.key = 'earth2d';

        event.add('toggleBottomVisible', (visible: boolean) => {
            const bottomNode = this.dm.getDataByTag('bottom');
            bottomNode.s('2d.visible', visible);
        });

        event.add('loadingProgress', (progress: number) => {
            const loadProgess = this.dm.getDataByTag('loadProgess');
            if (loadProgess) {
                loadProgess.a({
                    'percent': progress,
                    'progress': Math.ceil(progress * 100) + '%'
                });
            }
        });
    }
    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);
        const { kind, data, type } = e;
    }
    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView|ht.graph3d.Graph3dView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);

        player.play(view, '出场'); 
        player.playSymbol(view, null, this.dm.getDataByTag('loadCircle'));
        if (this._loaded) {
            this.finishLoaded();
        }
        else {
             event.add('finishLoaded', () => {
                this._loaded = true;
                this.finishLoaded();
            });
        }
    }
    finishLoaded() {
        const loadPanel = this.dm.getDataByTag('loadPanel');
        loadPanel && loadPanel.s('2d.visible', false);
        
        const view = this.view as ht.graph.GraphView;
        player.playSymbol(view, null, null);
        setTimeout(() => player.play(view, '切换按钮'), 1000);
        player.play(view, '边框动画');
        player.play(view, '左侧图标出现');
        player.play(view, '底板出现');
        player.play(view, '出场');

        const leftTopNode = this.dm.getDataByTag('leftTop');
        const leftBottomNode = this.dm.getDataByTag('leftBottom');
        this._fanAni = ht.Default.startAnim({
            frames: Infinity,
            interval: 0,
            action: () => {
                leftTopNode.a({
                    rotate1: (leftTopNode.a('rotate1') + 5 * DR) % PI2,
                    rotate2: (leftTopNode.a('rotate2') - 5 * DR) % PI2,
                    rotate3: (leftTopNode.a('rotate3') + 5 * DR) % PI2,
                });
                leftBottomNode.a({
                    rotate1: (leftBottomNode.a('rotate1') - 5 * DR) % PI2,
                    rotate2: (leftBottomNode.a('rotate2') + 5 * DR) % PI2,
                    rotate3: (leftBottomNode.a('rotate3') - 5 * DR) % PI2,
                    rotate4: (leftBottomNode.a('rotate4') + 5 * DR) % PI2,
                });
            }
        });
    }
    onTearDown() {
        super.onTearDown();
        this._fanAni && this._fanAni.stop();
    }
}