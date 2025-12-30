import Main from '../../Main';
import View from '../../View';
import event from '../../../util/NotifierManager';
import { fadeMask } from '../../../util/util';
import { INDEX, EVENT_SWITCH_3D_VIEW, EVENT_SWITCH_2D_VIEW } from '../../../util/constant';
import player from '../../../util/player';
import config, { setConfig } from '../../../config/config';
import { sameinteractive, samePostDeserialize } from './interactive';


export default class SeaFanMonitor2D extends View {
    /**
     * 海上监测
     * @param g2d 
     */
    constructor(g2d: ht.graph.GraphView) {
        super(g2d);

        this.url = 'displays/tenant/demo_WindEnergy/设计/海上单风机/监测.json';
        this.key = 'seaFanMonitor2D';

        const notifier = player.getNotifier();

        notifier.add((e: any) => {


        });
    }

    /** 圆形按钮 DOM */
    private _circleBtn: HTMLButtonElement | null = null;

    /** 创建一个圆形按钮，悬浮在在线监测区域上方，仅在本界面激活时存在 */
    private createCircleButton() {
        if (this._circleBtn) return;

        const btn = document.createElement('button');
        // 使用内嵌 SVG 图标（设备/监控屏幕）
        btn.innerHTML = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`;
        Object.assign(btn.style, {
            position: 'absolute',
            width: '60px',
            height: '60px',
            lineHeight: '60px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '50%',
            background: 'linear-gradient(180deg, #1e7dff 0%, #0062ff 100%)',
            color: '#ffffff',
            border: '3px solid rgba(255,255,255,0.45)',
            boxShadow: '0 0 6px rgba(0, 153, 255, 0.6)',
            cursor: 'pointer',
            right: '525px',   // 根据 UI 调整
            top: '660px',
            zIndex: '1000',
            fontSize: '28px',
            userSelect: 'none'
        } as CSSStyleDeclaration);

        btn.addEventListener('click', (e) => {
            // 如果前面已标记为双击，则忽略单击
            if ((e as any)._dbl) return;
            // 延迟执行，若短时间内检测到 dblclick 则取消
            const timer = setTimeout(() => {
                this.openGridPage();
            }, 250);
            (btn as any)._clickTimer = timer;
        });

        btn.addEventListener('dblclick', (e) => {
            // 标记以避免 click 逻辑触发
            (e as any)._dbl = true;
            // 取消未触发的 click 计时器
            if ((btn as any)._clickTimer) {
                clearTimeout((btn as any)._clickTimer);
                (btn as any)._clickTimer = null;
            }
            this.openDashboardPage();
        });

        // 将按钮添加到视图容器
        const parent = (this.view as ht.graph.GraphView).getView().parentElement || document.body;
        parent.appendChild(btn);
        this._circleBtn = btn;
    }

    /** iframe 覆盖层 */
    private _iframeOverlay: HTMLDivElement | null = null;

    /** 打开 test_grid.html 覆盖界面 */
    private openGridPage() {
        if (this._iframeOverlay) return; // 已打开

        const overlay = document.createElement('div');
        Object.assign(overlay.style, {
            position: 'fixed',
            left: '0',
            top: '0',
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.65)',
            zIndex: '2000',
        } as CSSStyleDeclaration);

        const iframe = document.createElement('iframe');
        iframe.src = 'cj/test_grid.html';
        Object.assign(iframe.style, {
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: '90%',
            height: '90%',
            transform: 'translate(-50%, -50%)',
            border: 'none',
            borderRadius: '8px',
            background: '#fff'
        } as CSSStyleDeclaration);

        // 关闭按钮
        const closeBtn = document.createElement('button');
        closeBtn.innerText = '×';
        Object.assign(closeBtn.style, {
            position: 'absolute',
            right: '20px',
            top: '20px',
            width: '40px',
            height: '40px',
            border: 'none',
            borderRadius: '50%',
            background: '#ff4d4f',
            color: '#fff',
            fontSize: '24px',
            cursor: 'pointer'
        } as CSSStyleDeclaration);

        closeBtn.addEventListener('click', () => this.closeGridPage());

        overlay.appendChild(iframe);
        overlay.appendChild(closeBtn);
        document.body.appendChild(overlay);
        this._iframeOverlay = overlay;
    }

    private closeGridPage() {
        if (this._iframeOverlay) {
            this._iframeOverlay.remove();
            this._iframeOverlay = null;
        }
    }

    /** 打开 simple_device_dashboard.html 覆盖层 */
    private openDashboardPage() {
        // 若已打开相同地址则直接返回
        if (this._iframeOverlay && (this._iframeOverlay.querySelector('iframe') as HTMLIFrameElement)?.src.includes('simple_device_dashboard.html')) {
            return;
        }
        // 先关闭现有覆盖层
        this.closeGridPage();

        const overlay = document.createElement('div');
        Object.assign(overlay.style, {
            position: 'fixed', left: '0', top: '0', width: '100%', height: '100%', background: 'rgba(0,0,0,0.65)', zIndex: '2000'
        } as CSSStyleDeclaration);

        const iframe = document.createElement('iframe');
        iframe.src = 'cj/simple_device_dashboard.html';
        Object.assign(iframe.style, {
            position: 'absolute', left: '50%', top: '50%', width: '90%', height: '90%', transform: 'translate(-50%, -50%)', border: 'none', borderRadius: '8px', background: '#fff'
        } as CSSStyleDeclaration);

        const closeBtn = document.createElement('button');
        closeBtn.innerText = '×';
        Object.assign(closeBtn.style, {
            position: 'absolute', right: '20px', top: '20px', width: '40px', height: '40px', border: 'none', borderRadius: '50%', background: '#ff4d4f', color: '#fff', fontSize: '24px', cursor: 'pointer'
        } as CSSStyleDeclaration);
        closeBtn.addEventListener('click', () => this.closeGridPage());

        overlay.appendChild(iframe);
        overlay.appendChild(closeBtn);
        document.body.appendChild(overlay);
        this._iframeOverlay = overlay;
    }

    handleInteractive(e: HTInteractiveEvent) {
        super.handleInteractive(e);

        sameinteractive.apply(this, arguments);

    }

    onPostDeserialize(json: any, dm: ht.DataModel, view: ht.graph.GraphView, list: ht.List) {
        super.onPostDeserialize(json, dm, view, list);

        // 仅当切换到单风机监测界面时才创建按钮
        this.createCircleButton();

        samePostDeserialize.apply(this, arguments);

        setTimeout(() => {
            player.play(view, '边框动画');
            player.play(view, '元素出现', null, '元素出现', null, 3);
            player.addEvent('元素出现', () => {
                player.playSymbol(view, '不循环', null);
                player.playSymbol(view, '入场', null);
                if (config['update2d']) {
                    player.playSymbol(view, '循环', null);
                }

                event.fire('monitorModule', null);
            })
        }, 50)

        dm.getDataByTag('fanList').a('ht.onSelectRow', (row: any, data: ht.Node, view: ht.graph.GraphView) => {
            data.s('state', '收起');
            setConfig('fanName', row.label);
            this.updateFanInfo();
        });

        dm.getDataByTag('fanPart').a('ht.onSelectRow', (row: any, data: ht.Node, view: ht.graph.GraphView) => {
            data.s('state', '收起');

            let fanPart = dm.getDataByTag('fanPart');
            let source: any[] = fanPart.a('ht.dataSource');
            let index = fanPart.a('ht.selectedIndex')[0];
            setConfig('fanName', source[index].label);
            this.updateFanInfo();

            let fanM = dm.getDataByTag('fanM');

            let mdMap: any = {
                'MDA': 'A叶片',
                'MDB': 'B叶片',
                'MDC': 'C叶片'
            };
            let mpMap: any = {
                'MP1': '迎风面',
                'MP2': '背风面',
                'MP3': '前缘',
                'MP4': '后缘'
            };
            let mqMap: any = {
                'MQ1': '叶尖',
                'MQ2': '中部上',
                'MQ3': '中部下',
                'MQ4': '根部'
            };
            let imageMap: any = {
                "MDAMP1MQ1": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP1MQ1.jpg",
                "MDCMP2MQ1": "assets/tenant/demo_WindEnergy/缺陷图片/MDCMP2MQ1.jpg",
                "MDBMP4MQ42": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ42.jpg",
                "MDBMP4MQ4": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ4.jpg",
                "MDBMP4MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ3.jpg",
                "MDBMP4MQ2": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ2.jpg",
                "MDBMP3MQ4": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP3MQ4.jpg",
                "MDBMP1MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP1MQ3.jpg",
                "MDAMP2MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP2MQ3.jpg",
                "MDAMP1MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP1MQ3.jpg"
            };

            let dataSource = fanPart.a('ht.dataSource') || [];
            let selectedIndex = fanPart.a('ht.selectedIndex')[0];

            let mddataSource = fanPart.a('md.ht.dataSource') || [];
            let mdselectedIndex = fanPart.a('md.ht.selectedIndex')[0];

            let mqdataSource = fanPart.a('mq.ht.dataSource') || [];
            let mqselectedIndex = fanPart.a('mq.ht.selectedIndex')[0];

            let mpdataSource = fanPart.a('mp.ht.dataSource') || [];
            let mpselectedIndex = fanPart.a('mp.ht.selectedIndex')[0];

            if (imageMap[mddataSource[mdselectedIndex].value + mpdataSource[mpselectedIndex].value + mqdataSource[mqselectedIndex].value]) {
                fanM.s('state', '显示');
            }
            else {
                fanM.s('state', null);
            }

        });

        if (config.from === '海上') {
            dm.getDataByTag('rightB').a('1639127105408493.text', '海缆监测');
        }
        else {
            dm.getDataByTag('rightB').a('1639127105408493.text', '集电线路');
        }
    }
    updateFanInfo() {
        const { dm, view } = this;
        let fan = config.fanList[config.fanName];
        let fanlist = dm.getDataByTag('fanList');

        event.fire('setName', fan.name);
        let index = 0;
        let source: any[] = fanlist.a('ht.dataSource');
        setConfig('stateName', fan.stateName);
        source.forEach((e, i) => {
            if (e.label === config.fanName) {
                index = i;
            }
        });
        fanlist.a('ht.selectedIndex', [index]);

        let fanPart = dm.getDataByTag('fanPart');
        fanPart.a('ht.selectedIndex', [index]);

        dm.getDataByTag('fanM').a('1645170530918943.code', fan.name);

    }
    getNode(tag: string) {
        return this.dm.getDataByTag(tag) as ht.Node
    }
    onSetup() {
        super.onSetup();
        event.add('showImageBoard', this.showImageBoard, this);
    }
    onTearDown() {
        // 先删除按钮
        if (this._circleBtn) {
            this._circleBtn.remove();
            this._circleBtn = null;
        }
        this.closeGridPage();
        super.onTearDown();
        event.remove('showImageBoard', this.showImageBoard, this);
    }

    /**
     * 展示缺陷图片
     * @param md 
     * @param mp 
     * @param mq 
     */
    showImageBoard({ md, mp, mq }: { md: string, mp: string, mq: string }) {
        const { dm } = this;
        let mdMap: any = {
            'MDA': 'A叶片',
            'MDB': 'B叶片',
            'MDC': 'C叶片'
        };
        let mpMap: any = {
            'MP1': '迎风面',
            'MP2': '背风面',
            'MP3': '前缘',
            'MP4': '后缘'
        };
        let mqMap: any = {
            'MQ1': '叶尖',
            'MQ2': '中部上',
            'MQ3': '中部下',
            'MQ4': '根部'
        };
        let imageMap: any = {
            "MDAMP1MQ1": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP1MQ1.jpg",
            "MDCMP2MQ1": "assets/tenant/demo_WindEnergy/缺陷图片/MDCMP2MQ1.jpg",
            "MDBMP4MQ42": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ42.jpg",
            "MDBMP4MQ4": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ4.jpg",
            "MDBMP4MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ3.jpg",
            "MDBMP4MQ2": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP4MQ2.jpg",
            "MDBMP3MQ4": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP3MQ4.jpg",
            "MDBMP1MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDBMP1MQ3.jpg",
            "MDAMP2MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP2MQ3.jpg",
            "MDAMP1MQ3": "assets/tenant/demo_WindEnergy/缺陷图片/MDAMP1MQ3.jpg"
        };
        let imageBoard = dm.getDataByTag('imageBoard');
        imageBoard.a('title', `${config.fanName}-${mdMap[md]}-${mqMap[mq]}-${mpMap[mp]}`);
        imageBoard.a('image', imageMap[md + mp + mq]);
        imageBoard.s('2d.visible', true);
    }
}